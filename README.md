# 🗺️ Real Estate Property Finder with Mapbox Geospatial Testing

A full-featured real estate platform built with React and Mapbox GL JS, featuring interactive maps, advanced geospatial search filters, and comprehensive Puppeteer integration tests.

## 📋 Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Docker Setup](#docker-setup)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Understanding the Project](#understanding-the-project)

## ✨ Features

### Core Features
- **Interactive Mapbox Integration**: Display 30+ properties with interactive markers
- **Advanced Geospatial Search**: 
  - Location autocomplete using Mapbox Geocoding API
  - Radius-based filtering using Haversine formula
  - Polygon boundary drawing for custom search areas
- **Property Listings**: Browse properties with detailed information
- **Property Details**: View comprehensive property information including nearby amenities
- **Filter System**: 
  - Price range filtering
  - Bedroom count filtering
  - Location-based radius search
  - Custom polygon boundary search
- **Saved Searches**: Save and load search configurations
- **Nearby Amenities**: Calculate and display amenities within 2km radius using Haversine formula

### Testing Features
- **Comprehensive Integration Tests**: 6 test suites covering all functionality
- **Puppeteer Automation**: Automated browser testing for user interactions
- **Test Result Reports**: JSON reports with detailed test results

## 🛠 Technology Stack

### Frontend
- **React** 18.2.0 - UI Framework
- **Mapbox GL JS** 3.18.1 - Interactive maps
- **CSS3** - Styling and responsive design

### Backend
- **Node.js** 18 - Runtime
- **Express.js** 4.18.2 - Web server

### Testing
- **Puppeteer** 24.37.3 - Headless browser automation
- **Jest** 29.7.0 - Test runner

### Infrastructure
- **Docker** & **Docker Compose** - Containerization
- **Alpine Linux** - Lightweight base images

## 📁 Project Structure

```
property-finder/
├── src/
│   ├── App.js                          # Main React component
│   ├── index.js                        # React entry point
│   ├── utils.js                        # Haversine formula & geospatial utilities
│   ├── properties.json                 # Mock property data (30 properties)
│   ├── amenities.json                  # Mock amenities data
│   └── components/
│       ├── PropertyCard.js             # Property card component
│       ├── PropertyDetail.js           # Property detail page component
│       └── SavedSearches.js            # Saved searches page component
├── public/
│   └── index.html                      # HTML entry point with styling
├── tests/
│   └── integration/
│       ├── map-initialization.test.js  # Map loading tests
│       ├── location-autocomplete.test.js # Location search tests
│       ├── geospatial-search.test.js   # Geospatial filtering tests
│       ├── map-interactions.test.js    # User interaction tests
│       ├── property-filtering.test.js  # Filter functionality tests
│       └── saved-searches.test.js      # Saved searches tests
├── test-results/                       # Generated test reports
│   ├── integration-report.json         # Detailed test results
│   ├── geospatial-test-summary.json    # Test summary
│   └── screenshots/                    # Test screenshots (if failures)
├── server.js                           # Express server
├── Dockerfile                          # App container definition
├── Dockerfile.test                     # Test container definition
├── docker-compose.yml                  # Docker Compose configuration
├── jest.config.js                      # Jest configuration
├── package.json                        # Dependencies and scripts
├── .env.example                        # Environment variables template
├── .env.test                           # Test environment variables
└── README.md                           # This file
```

## 🚀 Getting Started

### Prerequisites

- **Docker & Docker Compose** (recommended for one-command setup)
- OR **Node.js 18+** and **npm** (for local development)

### Quick Start with Docker

```bash
# 1. Clone the repository
cd property-finder

# 2. Create environment file (optional - uses .env.example defaults)
cp .env.example .env

# 3. Start both app and tests
docker-compose up

# The application will be available at http://localhost:3006
# Tests will run automatically and generate reports in ./test-results/
```

### Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Create .env file from example
cp .env.example .env

# 3. Start the application
npm start
# App runs at http://localhost:3006

# 4. In another terminal, run tests
npm run test:integration
```

## 🐳 Docker Setup

### Docker Commands

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f app
docker-compose logs -f puppeteer-integration-tests

# Stop services
docker-compose down

# Run tests only
docker-compose up puppeteer-integration-tests

# Execute commands in containers
docker-compose exec app npm start
docker-compose exec puppeteer-integration-tests npm run test:integration
```

### Services

**app service**
- Port: 3006
- Health check: `/health` endpoint
- Volumes: ./src, ./public
- Mounts test results at: ./test-results

**puppeteer-integration-tests service**
- Depends on: app service
- Runs: npm run test:integration
- Generates reports in: ./test-results

## 🔌 API Endpoints

### Application Routes

| Route | Purpose |
|-------|---------|
| `/` | Redirect to properties page |
| `/properties` | Main properties listing page with map |
| `/property/:id` | Property detail page |
| `/search` | Advanced search page |
| `/saved-searches` | Saved searches management page |

### Backend APIs

```bash
# Get all properties
GET http://localhost:3006/api/properties

# Get all amenities
GET http://localhost:3006/api/amenities

# Health check
GET http://localhost:3006/health
```

## 🧪 Testing

### Test Suites

#### 1. **Map Initialization** (`map-initialization.test.js`)
- Verifies page loads successfully
- Checks properties container exists
- Validates map container presence
- Waits for map load event
- Counts 30 markers on the map
- Verifies all filter elements exist
- Confirms initial map centering

**Key Test:** Ensures 30 property markers are displayed on load

#### 2. **Location Autocomplete** (`location-autocomplete.test.js`)
- Tests autocomplete suggestions appear while typing
- Verifies suggestion selection updates map
- Checks no suggestions when input is empty
- Tests autocomplete with different cities (SF, LA, NY)

**Key Test:** Typing "San" shows suggestions; clicking one centers the map

#### 3. **Geospatial Search** (`geospatial-search.test.js`)
- Tests radius-based filtering
- Verifies larger radius shows more results
- Tests polygon boundary drawing
- Tests price range filtering
- Tests bedroom filtering
- Validates results count display

**Key Test:** Setting radius to 5km shows fewer properties than 20km

#### 4. **Map Interactions** (`map-interactions.test.js`)
- Tests marker click highlights property card
- Verifies property cards are clickable
- Tests navigation to property detail
- Checks all property card elements exist
- Tests view toggle (map/list)
- Tests save property button

**Key Test:** Clicking a marker highlights the corresponding card

#### 5. **Property Filtering** (`property-filtering.test.js`)
- Tests minimum price filter
- Tests maximum price filter
- Tests combined filters
- Tests filter reset
- Tests radius slider adjustment
- Validates price input types

**Key Test:** Applying min price filter reduces visible properties

#### 6. **Saved Searches** (`saved-searches.test.js`)
- Tests save search button exists
- Tests saving current search with filters
- Tests saved searches page accessibility
- Tests empty state message
- Tests back button navigation
- Tests search restoration

**Key Test:** Save filters, navigate away, load search restores all filters

### Running Tests

```bash
# All tests
npm run test:integration

# Specific test file
npm run test:integration -- map-initialization.test.js

# With coverage
npm run test -- --coverage

# Watch mode (local development)
npm run test -- --watch
```

### Test Results

After running tests, check:
- `./test-results/integration-report.json` - Detailed results for each test
- `./test-results/geospatial-test-summary.json` - Summary statistics

## 📚 Understanding the Project

### Key Concepts

#### 1. **Haversine Formula** (`src/utils.js`)
Calculates great-circle distance between two points on Earth given their coordinates:

```javascript
// Example: Distance from San Francisco to Los Angeles
const distance = calculateHaversineDistance(37.7749, -122.4194, 34.0522, -118.2437);
// Returns: ~559 km
```

Used for:
- Radius-based property filtering
- Calculating distances to nearby amenities

#### 2. **Geospatial Filtering**

**Radius Filtering:**
```javascript
// Filter properties within 10km of map center
const filtered = filterPropertiesByRadius(properties, 37.7749, -122.4194, 10);
```

**Boundary Filtering:**
```javascript
// Filter properties inside a polygon
const polygon = [[37.7, -122.4], [37.8, -122.4], [37.8, -122.3]];
const filtered = filterPropertiesByBoundary(properties, polygon);
```

#### 3. **State Management**
React hooks manage application state:
- `properties` - Full property list
- `filteredProperties` - Filtered results
- `searchRadius` - Radius in kilometers
- `priceMin/Max` - Price range
- `bedroomFilter` - Minimum bedrooms
- `mapCenter` - Current map center
- `savedSearches` - Saved search configurations

#### 4. **Data Attributes**
All interactive elements have `data-testid` attributes for testing:

```html
<!-- Property card -->
<div data-testid="property-card-1">
  <h3 data-testid="property-title-1">Modern Downtown Loft</h3>
  <p data-testid="property-price-1">$450,000</p>
  <button data-testid="save-property-1">Save</button>
</div>

<!-- Map elements -->
<div data-testid="map-container"></div>
<div data-testid="map-marker-1"></div>
```

### Project Features Explained

#### **Properties Page (/properties)**
- Shows 30 properties from mock data
- Displays interactive Mapbox with property markers
- Filter panel with:
  - Location autocomplete
  - Radius slider
  - Price range inputs
  - Bedroom selector
  - Draw boundary button
  - Apply filters button
  - Save search button

#### **Property Detail Page (/property/:id)**
- Comprehensive property information
- Property images (placeholders)
- Features list
- Geographic coordinates
- **Nearby Amenities Section**
  - Uses Haversine formula to find nearby amenities
  - Shows amenity name, type, and distance
  - Limited to 2km radius by default

#### **Saved Searches Page (/saved-searches)**
- List of user's saved searches
- Each saved search shows:
  - Location
  - Radius
  - Price range
  - Bedroom filter
- Load search button - restores all filters and map state
- Delete search button - removes saved search

### Mock Data Structure

**Property Object:**
```javascript
{
  "id": 1,
  "title": "Modern Downtown Loft",
  "price": 450000,
  "address": "123 Main St",
  "city": "San Francisco",
  "state": "CA",
  "zipcode": "94102",
  "latitude": 37.7749,
  "longitude": -122.4194,
  "bedrooms": 2,
  "bathrooms": 2,
  "sqft": 1200,
  "propertyType": "Apartment",
  "yearBuilt": 2015,
  "images": ["url1", "url2"],
  "description": "Beautiful loft with city views",
  "features": ["Hardwood Floors", "Parking"]
}
```

**Amenity Object:**
```javascript
{
  "id": "amenity-1",
  "name": "Whole Foods Market",
  "type": "Grocery",
  "latitude": 37.7749,
  "longitude": -122.4194,
  "city": "San Francisco"
}
```

### Environment Variables

```bash
# .env file
MAPBOX_ACCESS_TOKEN=pk.test.mock-token-for-testing-purposes
MAPBOX_STYLE=mapbox://styles/mapbox/streets-v11
PORT=3006
NODE_ENV=development
APP_URL=http://localhost:3006
TEST_TIMEOUT=30000
```

## 📊 Test Coverage

The test suite covers:
- ✅ Map initialization and marker display
- ✅ Location autocomplete functionality
- ✅ Geospatial radius filtering
- ✅ Polygon boundary drawing
- ✅ Price and bedroom filtering
- ✅ User interactions (clicks, navigation)
- ✅ Saved searches functionality
- ✅ Nearby amenities calculation
- ✅ Data attribute validation

## 🎯 Learning Outcomes

After completing this project, you'll understand:

1. **Geospatial Concepts**
   - Haversine formula for distance calculation
   - Radius-based filtering
   - Polygon point-in-polygon detection

2. **Mapbox Integration**
   - Map initialization and configuration
   - Adding and managing markers
   - Geocoding API integration
   - Map event handling

3. **Puppeteer Testing**
   - Browser automation
   - Element selection and interaction
   - Waiting for asynchronous events
   - Screenshot and report generation

4. **React Development**
   - Component composition
   - State management with hooks
   - Conditional rendering
   - Data flow in applications

5. **Docker & Containerization**
   - Writing Dockerfiles
   - Docker Compose orchestration
   - Multi-stage builds
   - Container networking

## 🔐 Environment Configuration

### For Development
```bash
# .env (local development)
MAPBOX_ACCESS_TOKEN=your_real_mapbox_token_here
NODE_ENV=development
```

### For Testing
```bash
# .env.test (used in Docker containers)
MAPBOX_ACCESS_TOKEN=pk.test.mock-token-for-testing-purposes
NODE_ENV=test
```

The test mock token ensures evaluation can run without real Mapbox credentials.

## 🐛 Troubleshooting

**Tests timeout on container start:**
- The app has a health check. Wait a few seconds before running tests.
- Check: `docker-compose logs app`

**Port 3006 already in use:**
- Change port in `docker-compose.yml` or kill process on port 3006

**Puppeteer can't find Chrome:**
- Docker images pre-install Chromium
- For local: `npm install` should install Puppeteer with Chromium

**Map doesn't show:**
- Verify `mapbox://styles/` URL is correct in `.env`
- Check Mapbox API token is set

## 📝 Scripts

```json
{
  "start": "node server.js",              // Start dev server
  "dev": "node server.js",                // Same as start
  "test": "jest",                         // Run all tests
  "test:integration": "jest tests/integration", // Integration tests only
  "build": "echo Build complete"          // Build placeholder
}
```

## 🌍 Data Sources

- **Properties:** 30 mock properties across San Francisco, Los Angeles, New York
- **Amenities:** 12 mock amenities (grocery stores, parks, hospitals, landmarks)
- **Map Styling:** Mapbox Streets v11

## 📄 License

ISC

## 🤝 Contributing

This is an educational project demonstrating geospatial web development and testing practices.

---

**Happy exploring with Property Finder! 🗺️🏠**
