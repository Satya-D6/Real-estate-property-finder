import React from 'react';

function PropertyDetail({ property, amenities, onBack }) {
  return (
    <div data-testid="property-detail-container" className="property-detail">
      <button onClick={onBack} style={{ marginBottom: '20px' }}>
        ← Back to Properties
      </button>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 data-testid="property-title">{property.title}</h1>
        
        <h2 data-testid="property-price" style={{ color: '#2196F3', fontSize: '28px' }}>
          ${property.price.toLocaleString()}
        </h2>

        <p data-testid="property-full-address" style={{ fontSize: '16px', marginBottom: '20px' }}>
          {property.address}, {property.city}, {property.state} {property.zipcode}
        </p>

        {/* Property Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
          <div>
            <h3>Details</h3>
            <p><strong>Bedrooms:</strong> {property.bedrooms}</p>
            <p><strong>Bathrooms:</strong> {property.bathrooms}</p>
            <p><strong>Square Feet:</strong> {property.sqft.toLocaleString()}</p>
            <p><strong>Property Type:</strong> {property.propertyType}</p>
            <p><strong>Year Built:</strong> {property.yearBuilt}</p>
          </div>
          <div>
            <h3>Features</h3>
            <ul>
              {property.features.map((feature, idx) => (
                <li key={idx}>{feature}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Map */}
        <div data-testid="property-map" style={{ height: '300px', backgroundColor: '#f0f0f0', marginBottom: '30px', borderRadius: '8px' }}>
          <p style={{ padding: '20px', color: '#999' }}>Map would be displayed here</p>
        </div>

        {/* Coordinates */}
        <div data-testid="property-coordinates" style={{ backgroundColor: '#f5f5f5', padding: '15px', borderRadius: '8px', marginBottom: '30px' }}>
          <h3>Coordinates</h3>
          <p>Latitude: {property.latitude}</p>
          <p>Longitude: {property.longitude}</p>
        </div>

        {/* Nearby Amenities */}
        <div data-testid="nearby-amenities" style={{ marginBottom: '30px' }}>
          <h2>Nearby Amenities</h2>
          {amenities.length > 0 ? (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {amenities.map((amenity) => (
                <li
                  key={amenity.id}
                  data-testid={`amenity-distance-${amenity.id}`}
                  style={{
                    padding: '10px',
                    borderBottom: '1px solid #eee',
                    display: 'flex',
                    justifyContent: 'space-between'
                  }}
                >
                  <span>
                    <strong>{amenity.name}</strong> ({amenity.type})
                  </span>
                  <span style={{ color: '#2196F3' }}>
                    {amenity.distance.toFixed(2)} km away
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No amenities found within 2km</p>
          )}
        </div>

        {/* Description */}
        <div style={{ backgroundColor: '#f5f5f5', padding: '15px', borderRadius: '8px' }}>
          <h3>Description</h3>
          <p>{property.description}</p>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetail;
