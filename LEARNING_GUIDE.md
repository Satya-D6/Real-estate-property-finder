# 📚 LEARNING GUIDE: Real Estate Property Finder with Mapbox

This document explains every part of the project so you can understand how it works.

---

## 🎯 What This Project Does

This is a **real estate platform** that:
1. Shows 30 properties on an interactive map
2. Lets users filter properties by location, price, bedrooms
3. Calculates distances to nearby amenities
4. Automatically tests itself using a headless browser

---

## 📦 Part 1: Project Structure Explained

### **src/App.js** - The Main Application

This is the heart of the application. It:
- Initializes the Mapbox map
- Manages all filters and search state
- Handles user interactions
- Switches between different pages (properties, detail, saved searches)

**Key Concepts:**
```javascript
// useState hooks manage the state
const [properties, setProperties] = useState(propertiesData);  // All properties
const [filteredProperties, setFilteredProperties] = useState(propertiesData);  // Filtered results
const [searchRadius, setSearchRadius] = useState(10);  // Radius in kilometers
const [mapCenter, setMapCenter] = useState([-122.4194, 37.7749]);  // Map coordinates
```

**How it works:**
1. User opens the app → App.js loads
2. useEffect hook runs → initializes Mapbox map
3. Mapbox emits 'load' event → markers are added
4. User filters → applyFilters() updates filteredProperties
5. Component re-renders with new filtered properties

### **src/utils.js** - Geospatial Calculations

This file contains the **mathematical formulas** for distance calculations:

**Haversine Formula:**
```javascript
function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  // Great-circle distance formula
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
```

**What does it do?**
- Takes 2 coordinate pairs (latitude/longitude)
- Calculates the shortest distance between them on Earth's surface
- Returns distance in kilometers
- Used for: radius filtering, amenity distance calculation

**Example:**
```
San Francisco: 37.7749, -122.4194
Los Angeles: 34.0522, -118.2437
Distance: ~559 km
```

**Filtering Functions:**

1. **filterPropertiesByRadius**
```javascript
// Find all properties within 10km of San Francisco
const nearby = filterPropertiesByRadius(properties, 37.7749, -122.4194, 10);
```

2. **filterPropertiesByBoundary**
```javascript
// Find properties inside a polygon drawn on the map
const inPolygon = filterPropertiesByBoundary(properties, polygonCoordinates);
```

### **src/properties.json** - Mock Property Data

Contains 30 real estate listings distributed across:
- **San Francisco:** 10 properties (downtown, marina, castro, etc.)
- **Los Angeles:** 10 properties (hollywood, santa monica, beverly hills, etc.)
- **New York:** 10 properties (manhattan, brooklyn, williamsburg, etc.)

Each property has:
```javascript
{
  id: 1,
  title: "Modern Downtown Loft",
  price: 450000,
  address: "123 Main St",
  city: "San Francisco",
  latitude: 37.7749,      // Coordinate for geospatial calculation
  longitude: -122.4194,   // Coordinate for geospatial calculation
  bedrooms: 2,
  bathrooms: 2,
  sqft: 1200,
  features: ["Hardwood Floors", "Parking"]
}
```

### **src/amenities.json** - Nearby Places

12 amenities across the three cities:
- Grocery stores (Whole Foods)
- Parks (Golden Gate, Central)
- Hospitals (UCSF, Cedars-Sinai)
- Landmarks (Observatory, Statue of Liberty)

Each has latitude/longitude for distance calculation.

### **src/components/** - React Components

**PropertyCard.js**
- Displays a single property in the list
- Shows title, price, address, bedrooms/bathrooms
- Has a "Save Property" button
- Clickable to view details

**PropertyDetail.js**
- Full property information page
- Shows: address, price, features, description
- Displays nearby amenities with calculated distances
- Has a back button to return to list

**SavedSearches.js**
- Shows previously saved searches
- Allows loading or deleting saved searches
- Shows empty state if no searches saved

### **public/index.html** - HTML & Styling

The main HTML file with:
- `<div id="root"></div>` - React mounts here
- Mapbox CSS import
- Custom CSS for layout, filters, property cards
- Global styles for hover effects, responsive design

---

## 🗺️ Part 2: How Mapbox Works

### **Mapbox Initialization** (App.js)
```javascript
// Set API token (mock token for testing)
mapboxgl.accessToken = 'pk.test.mock-token-for-testing-purposes';

// Create map
const map = new mapboxgl.Map({
  container: mapContainer.current,    // HTML element to mount in
  style: 'mapbox://styles/mapbox/streets-v11',  // Map style
  center: [-122.4194, 37.7749],      // Start at SF
  zoom: 10                            // Zoom level
});
```

### **Adding Markers**
```javascript
properties.forEach(prop => {
  const markerNode = document.createElement('div');
  markerNode.setAttribute('data-testid', `map-marker-${prop.id}`);
  markerNode.className = 'marker';
  
  new mapboxgl.Marker(markerNode)
    .setLngLat([prop.longitude, prop.latitude])  // Position on map
    .addTo(map);                                 // Add to map
});
```

**What happens:**
1. For each property, create a DOM element
2. Set `data-testid` for testing
3. Create a Mapbox Marker at the property's coordinates
4. Add it to the map

### **Marker Click Handling**
```javascript
markerNode.addEventListener('click', () => {
  handleMarkerClick(prop.id);  // Highlight the property card
});
```

---

## 🔍 Part 3: How Filtering Works

### **Apply Filters Flow**

User action: Clicks "Apply Filters"
```
1. applyFilters() function runs
2. Start with all properties
3. Filter by price range
4. Filter by bedrooms
5. Filter by radius (if location set)
6. Filter by polygon boundary (if drawing active)
7. Update filteredProperties state
8. Re-render with new list + new markers on map
```

### **Example: Radius Filtering**

User types "San Francisco" and sets radius to 5km:

```javascript
// User selected SF (37.7749, -122.4194)
const centerLat = 37.7749;
const centerLon = -122.4194;
const radiusKm = 5;

// Filter properties
const filtered = properties.filter(property => {
  // Calculate distance from center to this property
  const distance = calculateHaversineDistance(
    centerLat, centerLon,
    property.latitude, property.longitude
  );
  // Keep only if within radius
  return distance <= radiusKm;
});
```

**Visual:**
```
Map Center (SF)
      |
      | 5km radius circle
      |
    [Property 1] ✓ 2km away - SHOW
    [Property 2] ✓ 4km away - SHOW
    [Property 3] ✗ 8km away - HIDE
```

---

## 🧪 Part 4: How Testing Works

### **Puppeteer Overview**

Puppeteer is a Node.js library that:
1. Launches a headless Chrome browser
2. Controls it programmatically
3. Simulates user actions (clicks, typing, scrolling)
4. Checks if elements are visible
5. Captures screenshots

### **Test Structure**

Each test file has this structure:

```javascript
describe('Test Suite Name', () => {
  let browser;
  let page;

  beforeAll(async () => {
    // Start browser once
    browser = await puppeteer.launch();
    page = await browser.newPage();
  });

  it('test name', async () => {
    // Go to app
    await page.goto('http://localhost:3006/properties');
    
    // Wait for element to appear
    await page.waitForSelector('[data-testid="map-loaded"]');
    
    // Count elements
    const count = await page.$$eval('[data-testid^="map-marker-"]', el => el.length);
    
    // Check result
    expect(count).toBe(30);
  });

  afterAll(async () => {
    // Close browser
    await browser.close();
  });
});
```

### **How Each Test Works**

#### Test 1: Map Initialization
```javascript
// 1. Navigate to properties page
await page.goto('http://localhost:3006/properties');

// 2. Wait for map to load
await page.waitForSelector('[data-testid="map-loaded"]');

// 3. Count markers on the map
const markerCount = await page.$$eval(
  '[data-testid^="map-marker-"]',
  el => el.length
);

// 4. Verify we have 30 markers
expect(markerCount).toBe(30);
```

#### Test 2: Location Autocomplete
```javascript
// 1. Type in location input
await page.type('[data-testid="location-autocomplete"]', 'San', { delay: 100 });

// 2. Wait for suggestions to appear
await page.waitForSelector('[data-testid="autocomplete-suggestion-0"]');

// 3. Click the first suggestion
await page.click('[data-testid="autocomplete-suggestion-0"]');

// 4. Verify the input value changed
const value = await page.$eval('[data-testid="location-autocomplete"]', el => el.value);
expect(value.length).toBeGreaterThan(0);
```

#### Test 3: Radius Filtering
```javascript
// 1. Get initial property count
const initialCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);

// 2. Set a small radius
await page.$eval('[data-testid="search-radius-slider"]', el => el.value = '5');

// 3. Click apply filters
await page.click('[data-testid="apply-filters-button"]');
await page.waitForTimeout(500);

// 4. Get filtered count
const filteredCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);

// 5. Verify fewer results
expect(filteredCount).toBeLessThanOrEqual(initialCount);
```

### **data-testid Attributes**

These special attributes are added to elements specifically for testing:

```html
<!-- Map element -->
<div data-testid="map-container"></div>

<!-- Filters -->
<input data-testid="location-autocomplete" />
<input data-testid="search-radius-slider" type="range" />
<input data-testid="price-min-input" type="number" />

<!-- Property cards -->
<div data-testid="property-card-1">
  <h3 data-testid="property-title-1">Title</h3>
  <p data-testid="property-price-1">Price</p>
  <button data-testid="save-property-1">Save</button>
</div>

<!-- Markers -->
<div data-testid="map-marker-1"></div>
```

**Why data-testid?**
- Puppeteer can find elements by this attribute
- Selectors don't break if CSS classes change
- Makes test code clear and maintainable

### **How Test Results Are Generated**

```javascript
// After each test, results are collected
const results = [
  {
    test: 'Map loads successfully',
    status: 'PASS',
    details: { markers: 30 }
  }
];

// Written to JSON file
fs.writeFileSync(
  'test-results/integration-report.json',
  JSON.stringify(results, null, 2)
);
```

**Output format:**
```json
{
  "timestamp": "2024-02-19T10:30:00.000Z",
  "totalTests": 42,
  "passed": 40,
  "failed": 2,
  "tests": [
    {
      "test": "Map loads successfully",
      "status": "PASS",
      "details": { "markers": 30 }
    }
  ]
}
```

---

## 🐳 Part 5: Docker & Containerization

### **Why Docker?**

Docker ensures:
- ✅ Same environment everywhere (dev, test, production)
- ✅ No "works on my machine" problems
- ✅ Easy distribution
- ✅ Isolated services

### **Dockerfile - For the Application**

```dockerfile
# Start from Node.js 18 on Alpine (small, lightweight)
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY src ./src
COPY public ./public
COPY server.js ./

# Expose port 3006
EXPOSE 3006

# Health check - Docker verifies app is running
HEALTHCHECK --interval=10s --timeout=5s \
  CMD curl -f http://localhost:3006/health

# Start the app
CMD ["npm", "start"]
```

**What happens:**
1. Pulls Node.js 18 Alpine image (140MB)
2. Sets working directory to /app
3. Copies package.json and installs dependencies
4. Copies source code
5. Exposes port 3006
6. Starts the server with `npm start`

### **Dockerfile.test - For Running Tests**

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install Chromium (required by Puppeteer)
RUN apk add --no-cache chromium

# Copy and install dependencies
COPY package*.json ./
RUN npm install

# Copy tests
COPY tests ./tests
COPY jest.config.js ./

# Set Puppeteer to use installed Chromium
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Run tests
CMD ["npm", "run", "test:integration"]
```

### **docker-compose.yml - Orchestration**

```yaml
version: '3.8'

services:
  app:
    build: .                    # Build from Dockerfile
    ports:
      - "3006:3006"            # Map port 3006
    environment:
      - MAPBOX_ACCESS_TOKEN=pk.test...  # Pass env vars
    healthcheck:               # Check if app is running
      test: ["CMD", "curl", "-f", "http://localhost:3006/health"]
      interval: 10s
    networks:
      - property-finder-network  # Connect to network

  puppeteer-integration-tests:
    build:
      context: .
      dockerfile: Dockerfile.test
    depends_on:
      app:
        condition: service_healthy  # Wait for app to be healthy
    volumes:
      - ./test-results:/app/test-results  # Get test results from container
    command: npm run test:integration
    networks:
      - property-finder-network
```

### **How Docker Compose Works**

```
User runs: docker-compose up

1. app service:
   ├─ Build Dockerfile
   ├─ Start Node.js server
   ├─ Run health check
   └─ Ready at http://localhost:3006

2. puppeteer-integration-tests service:
   ├─ Build Dockerfile.test
   ├─ Wait for app to be healthy
   ├─ Launch Puppeteer
   ├─ Run all tests
   ├─ Write results to test-results/
   └─ Exit

Result: Both services connected on same network
```

---

## 🚀 Part 6: Running the Project

### **Method 1: Docker (Recommended)**

```bash
# One command - sets everything up
docker-compose up

# What happens:
# 1. App starts at http://localhost:3006
# 2. Tests run automatically
# 3. Test results written to test-results/
```

### **Method 2: Local Development**

```bash
# Install dependencies
npm install

# Start the app
npm start
# App runs at http://localhost:3006

# In another terminal
npm run test:integration
```

---

## 💡 Key Learnings Summary

| Concept | What It Does | Where It's Used |
|---------|-------------|-----------------|
| **Haversine Formula** | Calculates distance between coordinates | Radius filtering, amenity distance |
| **Mapbox GL JS** | Interactive web maps | Map display, markers, geocoding |
| **React Hooks** | Manage component state | Filter state, map state, pagination |
| **Puppeteer** | Browser automation | Automated testing |
| **Docker** | Containerization | One-command setup |
| **Geospatial Filtering** | Filter by location | Radius search, polygon search |
| **Data Attributes** | Hook for testing | data-testid selectors |

---

## 🎓 What You've Learned

1. **Frontend Development**
   - React components and hooks
   - State management
   - Conditional rendering
   - Event handling

2. **Geospatial Concepts**
   - Latitude/longitude coordinates
   - Distance calculations
   - Radius-based filtering
   - Polygon point-in-polygon detection

3. **API Integration**
   - Mapbox GL JS
   - Geocoding API
   - Mock data handling

4. **Testing**
   - Browser automation
   - Asynchronous testing
   - Element selection
   - Assertion writing

5. **DevOps**
   - Docker and Docker Compose
   - Container orchestration
   - Health checks
   - Environment variables

6. **Full-Stack Development**
   - Frontend (React)
   - Backend (Express.js)
   - Database (JSON mock data)
   - Testing (Puppeteer)

---

## 📞 Need Help?

- Check **README.md** for setup instructions
- Review test files for examples
- Look at **App.js** for component structure
- Check **utils.js** for geospatial functions
- Review **docker-compose.yml** for architecture

---

**Congratulations! You now have a complete understanding of this real estate geospatial application! 🎉**
