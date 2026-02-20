# ⚡ Quick Reference Guide

## 🚀 Quick Start

```bash
# Docker (Recommended - One Command)
docker-compose up

# Local Development
npm install
npm start                  # Terminal 1
npm run test:integration  # Terminal 2 (in another terminal)
```

## 📍 Key URLs

| URL | Purpose |
|-----|---------|
| http://localhost:3006 | Home page |
| http://localhost:3006/properties | Main properties listing |
| http://localhost:3006/property/1 | Property detail (ID=1) |
| http://localhost:3006/saved-searches | Saved searches |
| http://localhost:3006/health | Health check |

## 📁 Important Files

| File | Purpose |
|------|---------|
| `src/App.js` | Main React component with all logic |
| `src/utils.js` | Haversine formula and geospatial functions |
| `src/properties.json` | 30 mock properties |
| `src/amenities.json` | 12 mock amenities |
| `server.js` | Express.js backend |
| `tests/integration/*.js` | 6 Puppeteer test files |
| `docker-compose.yml` | Docker orchestration |
| `.env.example` | Environment variable template |

## 🔧 Environment Variables

```bash
MAPBOX_ACCESS_TOKEN=pk.test.mock-token-for-testing-purposes
MAPBOX_STYLE=mapbox://styles/mapbox/streets-v11
PORT=3006
NODE_ENV=development
APP_URL=http://localhost:3006
TEST_TIMEOUT=30000
```

## 📊 Haversine Formula (One-Liner Explanation)

**Formula:** Calculates the shortest distance between two points on Earth using their latitude and longitude.

**Usage:**
```javascript
const distance = calculateHaversineDistance(37.7749, -122.4194, 34.0522, -118.2437);
// Returns: ~559 km (SF to LA)
```

## 🧪 Running Tests

```bash
# All tests
npm run test:integration

# Docker tests
docker-compose up puppeteer-integration-tests

# Specific test
npm run test:integration -- map-initialization.test.js

# Watch mode
npm run test -- --watch
```

## 📦 Docker Commands

```bash
# Build and start
docker-compose up

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f app
docker-compose logs -f puppeteer-integration-tests

# Stop
docker-compose down

# Rebuild
docker-compose build --no-cache

# Run tests only
docker-compose up puppeteer-integration-tests
```

## 🎯 Test Files Overview

| Test File | Covers |
|-----------|--------|
| `map-initialization.test.js` | Map loads, 30 markers display |
| `location-autocomplete.test.js` | Location search, suggestions |
| `geospatial-search.test.js` | Radius filter, boundary drawing |
| `map-interactions.test.js` | Marker clicks, card highlights |
| `property-filtering.test.js` | Price, bedroom, radius filters |
| `saved-searches.test.js` | Save, load, delete searches |

## 💾 Test Results Location

After running tests:
- `test-results/integration-report.json` - Detailed results
- `test-results/geospatial-test-summary.json` - Summary
- `test-results/screenshots/` - Failed test screenshots

## 🗺️ Component Hierarchy

```
App (Main)
├── Filter Panel
│   ├── Location Autocomplete
│   ├── Radius Slider
│   ├── Price Inputs
│   ├── Bedroom Select
│   └── Apply Buttons
├── Main Content
│   ├── Map Container
│   │   └── Property Markers
│   └── Property List
│       └── PropertyCard (×30)
├── PropertyDetail Page
│   ├── Property Info
│   ├── Features
│   └── Nearby Amenities
└── SavedSearches Page
    └── Saved Search Items
```

## 🎯 Key Functions in utils.js

```javascript
calculateHaversineDistance(lat1, lon1, lat2, lon2)
  ↓ Returns distance in km between two coordinates

filterPropertiesByRadius(properties, centerLat, centerLon, radiusKm)
  ↓ Returns properties within radius

filterPropertiesByBoundary(properties, polygon)
  ↓ Returns properties inside polygon

findNearbyAmenities(amenities, propLat, propLon, radiusKm)
  ↓ Returns amenities within radius with distances

isPointInPolygon(lat, lon, polygon)
  ↓ Checks if point is inside polygon
```

## 🔍 Testing Patterns

### Wait for Element
```javascript
await page.waitForSelector('[data-testid="map-loaded"]');
```

### Click Element
```javascript
await page.click('[data-testid="apply-filters-button"]');
```

### Type Text
```javascript
await page.type('[data-testid="location-autocomplete"]', 'San Francisco');
```

### Get Element Value
```javascript
const value = await page.$eval('[data-testid="price-min-input"]', el => el.value);
```

### Count Elements
```javascript
const count = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
```

### Change Slider
```javascript
await page.$eval('[data-testid="search-radius-slider"]', el => el.value = '10');
```

### Select Dropdown
```javascript
await page.select('[data-testid="bedrooms-select"]', '3');
```

## 🐳 Docker Network

```
┌─────────────────────────────────────┐
│  Docker Compose Network             │
│  (property-finder-network)          │
│                                     │
│  ┌────────────────────────────┐   │
│  │  app service               │   │
│  │  :3006                     │   │
│  │  http://app:3006 (internal)│   │
│  └────────────────────────────┘   │
│           ▲                        │
│           │ depends_on             │
│           │ healthcheck            │
│           ▼                        │
│  ┌────────────────────────────┐   │
│  │  Tests service             │   │
│  │  Puppeteer                 │   │
│  │  Writes to test-results/   │   │
│  └────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

## 📊 Data Flow

```
User Input (Filter)
      ↓
App.js applyFilters()
      ↓
utils.filterPropertiesByRadius()
      ↓
Use Haversine Formula
      ↓
Return filtered properties
      ↓
Update filteredProperties state
      ↓
React re-renders with new data
      ↓
New markers added to map
      ↓
New property cards displayed
```

## 🔐 Environment Setup

**For Development:**
```bash
cp .env.example .env
# Edit .env with your real Mapbox token
```

**For Docker/Testing:**
```bash
# Uses .env.test automatically
# Contains mock Mapbox token
```

## 📈 Performance Tips

- Mapbox tiles are cached in browser
- Properties data loaded once at startup
- Radius filtering happens client-side (fast)
- Markers updated incrementally
- Tests run in parallel when possible

## ✅ Verification Checklist

After setup, verify:
- [ ] App loads at http://localhost:3006
- [ ] 30 properties display in list
- [ ] 30 markers appear on map
- [ ] Filters update property list
- [ ] Clicking marker highlights card
- [ ] Location autocomplete works
- [ ] Can save and load searches
- [ ] All 6 test files run without errors
- [ ] Test results files generated
- [ ] Docker health checks pass

## 🐛 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 3006 in use | Change port in docker-compose.yml or kill process |
| Map not showing | Check Mapbox token in .env |
| Tests timeout | Wait for app health check (10s) before tests run |
| Docker won't build | Run `docker-compose build --no-cache` |
| Permission denied | Use `sudo docker-compose` (Linux/Mac) |
| Node modules issues | Delete node_modules and run `npm install` |

## 📚 Learning Path

1. **Start:** Read LEARNING_GUIDE.md
2. **Understand:** Review src/App.js and src/utils.js
3. **Explore:** Run the app with `npm start`
4. **Test:** Run tests with `npm run test:integration`
5. **Deploy:** Use `docker-compose up`
6. **Extend:** Add your own properties or filters

## 🎓 Concepts Covered

- ✅ React Hooks (useState, useEffect)
- ✅ Mapbox GL JS integration
- ✅ Haversine formula
- ✅ Geospatial filtering
- ✅ Puppeteer automation
- ✅ Jest testing
- ✅ Docker containerization
- ✅ Express.js backend
- ✅ State management
- ✅ Component composition

## 📞 File Organization

```
property-finder/
├── src/                    ← Source code
│   ├── App.js             ← Main logic
│   ├── utils.js           ← Geospatial functions
│   ├── properties.json    ← Mock data (30)
│   ├── amenities.json     ← Amenities (12)
│   ├── components/        ← React components
│   │   ├── PropertyCard.js
│   │   ├── PropertyDetail.js
│   │   └── SavedSearches.js
│   └── index.js           ← React entry
├── tests/integration/     ← Test files (6)
├── public/                ← HTML & CSS
├── test-results/          ← Test output
├── server.js              ← Express backend
├── Dockerfile             ← App container
├── Dockerfile.test        ← Test container
├── docker-compose.yml     ← Orchestration
├── jest.config.js         ← Test config
├── package.json           ← Dependencies
├── .env.example           ← Env template
├── .env.test              ← Test env
├── README.md              ← Setup guide
├── LEARNING_GUIDE.md      ← This guide
└── QUICKREF.md            ← Quick reference
```

---

**Ready to go! Start with:** `docker-compose up` 🚀
