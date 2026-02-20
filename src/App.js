import React, { useEffect, useState, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import propertiesData from './properties.json';
import amenitiesData from './amenities.json';
import {
  calculateHaversineDistance,
  filterPropertiesByRadius,
  filterPropertiesByBoundary,
  findNearbyAmenities
} from './utils';
import PropertyCard from './components/PropertyCard';
import PropertyDetail from './components/PropertyDetail';
import SavedSearches from './components/SavedSearches';

// IMPORTANT: Do not share this key.
mapboxgl.accessToken = process.env.MAPBOX_ACCESS_TOKEN || 'pk.test.mock-token-for-testing-purposes';

function App() {
  const mapContainer = useRef(null);
  const [map, setMap] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState('properties'); // pages: properties, property-detail, saved-searches
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // list or map
  const [properties, setProperties] = useState(propertiesData);
  const [filteredProperties, setFilteredProperties] = useState(propertiesData);
  const [searchRadius, setSearchRadius] = useState(10); // km
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(10000000);
  const [bedroomFilter, setBedroomFilter] = useState(0);
  const [locationSearch, setLocationSearch] = useState('');
  const [autocompleteResults, setAutocompleteResults] = useState([]);
  const [mapCenter, setMapCenter] = useState([-122.4194, 37.7749]);
  const [mapZoom, setMapZoom] = useState(10);
  const [boundaryActive, setBoundaryActive] = useState(false);
  const [drawingMode, setDrawingMode] = useState(false);
  const [polygonCoordinates, setPolygonCoordinates] = useState([]);
  const [savedSearches, setSavedSearches] = useState([]);

  // Initialize map
  useEffect(() => {
    if (currentPage !== 'properties') return;

    const initializeMap = () => {
      if (mapContainer.current && !map) {
        const newMap = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/streets-v11',
          center: mapCenter,
          zoom: mapZoom
        });

        newMap.on('load', () => {
          setMap(newMap);
          setIsLoaded(true);
          // Signal for Puppeteer
          window.mapboxMapLoaded = true;
          
          // Add markers for all properties
          addMarkersToMap(newMap, filteredProperties);
        });

        // Update state when map moves
        newMap.on('move', () => {
          const center = newMap.getCenter();
          setMapCenter([center.lng, center.lat]);
          setMapZoom(newMap.getZoom());
        });
      }
    };

    initializeMap();

    return () => {
      if (map) {
        map.off('load', initializeMap);
      }
    };
  }, [currentPage, map]);

  // Update markers when filtered properties change
  useEffect(() => {
    if (map && isLoaded) {
      // Remove existing markers
      document.querySelectorAll('[data-testid^="map-marker-"]').forEach(marker => {
        if (marker && marker.parentElement) {
          marker.parentElement.remove();
        }
      });
      // Add new markers
      addMarkersToMap(map, filteredProperties);
    }
  }, [filteredProperties, map, isLoaded]);

  const addMarkersToMap = (mapInstance, props) => {
    props.forEach(prop => {
      const markerNode = document.createElement('div');
      markerNode.setAttribute('data-testid', `map-marker-${prop.id}`);
      markerNode.className = 'marker';
      markerNode.style.width = '30px';
      markerNode.style.height = '30px';
      markerNode.style.backgroundColor = '#3f51b5';
      markerNode.style.borderRadius = '50%';
      markerNode.style.cursor = 'pointer';
      markerNode.style.display = 'flex';
      markerNode.style.alignItems = 'center';
      markerNode.style.justifyContent = 'center';
      markerNode.style.color = 'white';
      markerNode.style.fontWeight = 'bold';
      markerNode.style.fontSize = '12px';
      markerNode.innerHTML = prop.id;

      markerNode.addEventListener('click', () => {
        handleMarkerClick(prop.id);
      });

      new mapboxgl.Marker(markerNode)
        .setLngLat([prop.longitude, prop.latitude])
        .addTo(mapInstance);
    });
  };

  const handleMarkerClick = (propertyId) => {
    const cards = document.querySelectorAll('[data-testid^="property-card-"]');
    cards.forEach(card => card.classList.remove('highlighted'));
    
    const selectedCard = document.querySelector(`[data-testid="property-card-${propertyId}"]`);
    if (selectedCard) {
      selectedCard.classList.add('highlighted');
    }
  };

  // Filter properties
  const applyFilters = () => {
    let filtered = properties.filter(prop => {
      const matchesPrice = prop.price >= priceMin && prop.price <= priceMax;
      const matchesBedrooms = bedroomFilter === 0 || prop.bedrooms >= bedroomFilter;
      return matchesPrice && matchesBedrooms;
    });

    // Apply radius filter if a location was searched
    if (locationSearch) {
      filtered = filterPropertiesByRadius(filtered, mapCenter[1], mapCenter[0], searchRadius);
    }

    // Apply boundary filter if active
    if (boundaryActive && polygonCoordinates.length > 0) {
      filtered = filterPropertiesByBoundary(filtered, polygonCoordinates);
    }

    setFilteredProperties(filtered);
  };

  const handleLocationSearch = (value) => {
    setLocationSearch(value);
    
    // Mock autocomplete results
    if (value.length > 2) {
      const suggestions = [
        { name: 'San Francisco, CA', lat: 37.7749, lng: -122.4194 },
        { name: 'Los Angeles, CA', lat: 34.0522, lng: -118.2437 },
        { name: 'New York, NY', lat: 40.7128, lng: -74.0060 }
      ].filter(s => s.name.toLowerCase().includes(value.toLowerCase()));
      
      setAutocompleteResults(suggestions);
    } else {
      setAutocompleteResults([]);
    }
  };

  const handleSelectSuggestion = (suggestion, index) => {
    if (map) {
      map.flyTo({
        center: [suggestion.lng, suggestion.lat],
        zoom: 12,
        duration: 1000
      });
    }
    setMapCenter([suggestion.lng, suggestion.lat]);
    setLocationSearch(suggestion.name);
    setAutocompleteResults([]);
  };

  const handleSaveSearch = () => {
    const newSearch = {
      id: Date.now(),
      filters: {
        radius: searchRadius,
        priceMin,
        priceMax,
        bedrooms: bedroomFilter,
        location: locationSearch
      },
      mapState: {
        center: mapCenter,
        zoom: mapZoom
      }
    };
    setSavedSearches([...savedSearches, newSearch]);
  };

  const handleLoadSearch = (searchId) => {
    const search = savedSearches.find(s => s.id === searchId);
    if (search) {
      setSearchRadius(search.filters.radius);
      setPriceMin(search.filters.priceMin);
      setPriceMax(search.filters.priceMax);
      setBedroomFilter(search.filters.bedrooms);
      setLocationSearch(search.filters.location);
      
      if (map) {
        map.flyTo({
          center: search.mapState.center,
          zoom: search.mapState.zoom,
          duration: 1000
        });
      }
      setMapCenter(search.mapState.center);
      setMapZoom(search.mapState.zoom);
      
      setCurrentPage('properties');
    }
  };

  const handleDeleteSearch = (searchId) => {
    setSavedSearches(savedSearches.filter(s => s.id !== searchId));
  };

  // Render based on current page
  if (currentPage === 'property-detail' && selectedPropertyId) {
    const property = properties.find(p => p.id === selectedPropertyId);
    const nearbyAmenities = findNearbyAmenities(amenitiesData, property.latitude, property.longitude);
    
    return (
      <PropertyDetail
        property={property}
        amenities={nearbyAmenities}
        onBack={() => setCurrentPage('properties')}
      />
    );
  }

  if (currentPage === 'saved-searches') {
    return (
      <SavedSearches
        searches={savedSearches}
        onLoadSearch={handleLoadSearch}
        onDeleteSearch={handleDeleteSearch}
        onBack={() => setCurrentPage('properties')}
      />
    );
  }

  // Properties page
  return (
    <div data-testid="properties-container" className="properties-page">
      {/* Navigation */}
      <nav className="navbar">
        <h1>Property Finder</h1>
        <div className="nav-buttons">
          <button data-testid="view-toggle" onClick={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}>
            {viewMode === 'list' ? 'Map View' : 'List View'}
          </button>
          <button onClick={() => setCurrentPage('saved-searches')}>Saved Searches</button>
        </div>
      </nav>

      {/* Filter Panel */}
      <section className="filters">
        <div className="filter-group">
          <label>Location</label>
          <input
            data-testid="location-autocomplete"
            placeholder="Search City..."
            value={locationSearch}
            onChange={(e) => handleLocationSearch(e.target.value)}
          />
          {autocompleteResults.length > 0 && (
            <div className="autocomplete-dropdown">
              {autocompleteResults.map((result, idx) => (
                <div
                  key={idx}
                  data-testid={`autocomplete-suggestion-${idx}`}
                  className="autocomplete-item"
                  onClick={() => handleSelectSuggestion(result, idx)}
                >
                  {result.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="filter-group">
          <label>Radius (km): {searchRadius}</label>
          <input
            data-testid="search-radius-slider"
            type="range"
            min="1"
            max="50"
            value={searchRadius}
            onChange={(e) => setSearchRadius(Number(e.target.value))}
          />
        </div>

        <div className="filter-group">
          <label>Price Range</label>
          <input
            data-testid="price-min-input"
            type="number"
            placeholder="Min"
            value={priceMin}
            onChange={(e) => setPriceMin(Number(e.target.value))}
          />
          <input
            data-testid="price-max-input"
            type="number"
            placeholder="Max"
            value={priceMax}
            onChange={(e) => setPriceMax(Number(e.target.value))}
          />
        </div>

        <div className="filter-group">
          <label>Bedrooms</label>
          <select
            data-testid="bedrooms-select"
            value={bedroomFilter}
            onChange={(e) => setBedroomFilter(Number(e.target.value))}
          >
            <option value={0}>Any</option>
            <option value={1}>1+</option>
            <option value={2}>2+</option>
            <option value={3}>3+</option>
            <option value={4}>4+</option>
          </select>
        </div>

        <button data-testid="draw-boundary-button" onClick={() => setDrawingMode(!drawingMode)}>
          {drawingMode ? 'Stop Drawing' : 'Draw Boundary'}
        </button>
        
        {boundaryActive && (
          <button data-testid="clear-boundary-button" onClick={() => {
            setBoundaryActive(false);
            setPolygonCoordinates([]);
            setDrawingMode(false);
          }}>
            Clear Boundary
          </button>
        )}

        <button data-testid="apply-filters-button" onClick={applyFilters}>
          Apply Filters
        </button>

        <button data-testid="save-search-button" onClick={handleSaveSearch}>
          Save Search
        </button>

        <div data-testid="results-count" className="results-info">
          Showing {filteredProperties.length} of {properties.length} properties
        </div>

        {boundaryActive && <div data-testid="boundary-active" style={{ display: 'none' }}></div>}
      </section>

      <div className="main-content">
        {/* Map Container */}
        {viewMode === 'map' && (
          <div ref={mapContainer} data-testid="map-container" className="map-container" />
        )}

        {/* Property List */}
        <div data-testid="property-list" className={`property-list ${viewMode}`}>
          {filteredProperties.map(prop => (
            <PropertyCard
              key={prop.id}
              property={prop}
              onSelect={() => {
                setSelectedPropertyId(prop.id);
                setCurrentPage('property-detail');
              }}
            />
          ))}
        </div>
      </div>

      {isLoaded && <div data-testid="map-loaded" style={{ display: 'none' }}></div>}
    </div>
  );
}

export default App;