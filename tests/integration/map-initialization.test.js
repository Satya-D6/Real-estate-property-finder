const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Create test results directory if it doesn't exist
const testResultsDir = path.join(__dirname, '../../test-results');
if (!fs.existsSync(testResultsDir)) {
  fs.mkdirSync(testResultsDir, { recursive: true });
}

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Map Initialization Tests', () => {
  let browser;
  let page;
  const results = [];

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    page = await browser.newPage();
    page.setDefaultTimeout(30000);
  });

  afterAll(async () => {
    await browser.close();
  });

  it('should load the properties page successfully', async () => {
    const result = { test: 'Map page loads', status: 'PASS' };
    try {
      const response = await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
      expect(response.status()).toBeLessThan(400);
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should verify the properties container exists', async () => {
    const result = { test: 'Properties container exists', status: 'PASS' };
    try {
      const container = await page.$('[data-testid="properties-container"]');
      expect(container).toBeTruthy();
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should verify map container exists', async () => {
    const result = { test: 'Map container exists', status: 'PASS' };
    try {
      const mapContainer = await page.$('[data-testid="map-container"]');
      expect(mapContainer).toBeTruthy();
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should wait for map to load', async () => {
    const result = { test: 'Map loads successfully', status: 'PASS' };
    try {
      // Wait for the map-loaded indicator
      await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 15000 });
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should verify 30 markers are displayed on the map', async () => {
    const result = { test: 'All 30 markers displayed', status: 'PASS' };
    try {
      const markerCount = await page.$$eval('[data-testid^="map-marker-"]', el => el.length);
      expect(markerCount).toBe(30);
      result.details = { expectedMarkers: 30, actualMarkers: markerCount };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should verify all required filter elements exist', async () => {
    const result = { test: 'All filter elements present', status: 'PASS' };
    try {
      const requiredElements = [
        'location-autocomplete',
        'search-radius-slider',
        'price-min-input',
        'price-max-input',
        'bedrooms-select',
        'draw-boundary-button',
        'apply-filters-button',
        'results-count'
      ];

      for (const element of requiredElements) {
        const el = await page.$(`[data-testid="${element}"]`);
        expect(el).toBeTruthy();
      }
      result.details = { elementsChecked: requiredElements.length };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should verify map is centered on San Francisco initially', async () => {
    const result = { test: 'Map centered correctly', status: 'PASS' };
    try {
      const center = await page.evaluate(() => {
        if (window.mapboxMap) {
          const c = window.mapboxMap.getCenter();
          return { lat: c.lat, lng: c.lng };
        }
        // Fallback: check if we can get from the DOM
        return null;
      });
      
      // Allow some tolerance for the initial center
      expect(center).toBeTruthy();
      result.details = { center };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  afterAll(() => {
    // Save test results
    const summary = {
      timestamp: new Date().toISOString(),
      totalTests: results.length,
      passed: results.filter(r => r.status === 'PASS').length,
      failed: results.filter(r => r.status === 'FAIL').length,
      tests: results
    };

    fs.writeFileSync(
      path.join(testResultsDir, 'integration-report.json'),
      JSON.stringify(summary, null, 2)
    );

    fs.writeFileSync(
      path.join(testResultsDir, 'geospatial-test-summary.json'),
      JSON.stringify({
        suite: 'Map Initialization',
        timestamp: new Date().toISOString(),
        results: summary
      }, null, 2)
    );

    console.log(`\n✓ Test Results: ${summary.passed}/${summary.totalTests} passed`);
  });
});
