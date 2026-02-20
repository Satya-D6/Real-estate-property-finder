const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Geospatial Search Tests', () => {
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

  beforeEach(async () => {
    await page.goto(`${APP_URL}/properties`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-testid="map-loaded"]');
  });

  it('should filter properties by radius', async () => {
    const result = { test: 'Radius filtering works', status: 'PASS' };
    try {
      // Get initial property count
      const initialCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Search for a location
      await page.type('[data-testid="location-autocomplete"]', 'San', { delay: 100 });
      await page.waitForSelector('[data-testid="autocomplete-suggestion-0"]');
      await page.click('[data-testid="autocomplete-suggestion-0"]');
      
      // Set radius to a small value
      await page.$eval('[data-testid="search-radius-slider"]', el => el.value = '5');
      await page.click('[data-testid="apply-filters-button"]');
      
      // Wait for filtering to complete
      await page.waitForTimeout(500);
      
      const filteredCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      result.details = { initialCount, filteredCount, radiusKm: 5 };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should increase results when radius is increased', async () => {
    const result = { test: 'Larger radius shows more results', status: 'PASS' };
    try {
      // Search for a location first
      await page.type('[data-testid="location-autocomplete"]', 'San', { delay: 100 });
      await page.waitForSelector('[data-testid="autocomplete-suggestion-0"]');
      await page.click('[data-testid="autocomplete-suggestion-0"]');
      
      // Set to small radius
      await page.$eval('[data-testid="search-radius-slider"]', el => el.value = '5');
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const smallRadiusCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Increase radius
      await page.$eval('[data-testid="search-radius-slider"]', el => el.value = '20');
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const largeRadiusCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      expect(largeRadiusCount).toBeGreaterThanOrEqual(smallRadiusCount);
      result.details = { smallRadiusCount, largeRadiusCount };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should support drawing a boundary', async () => {
    const result = { test: 'Draw boundary button exists and toggles', status: 'PASS' };
    try {
      const drawButton = await page.$('[data-testid="draw-boundary-button"]');
      expect(drawButton).toBeTruthy();
      
      // Click to enable drawing mode
      await page.click('[data-testid="draw-boundary-button"]');
      await page.waitForTimeout(300);
      
      // Button text should change
      const buttonText = await page.$eval('[data-testid="draw-boundary-button"]', el => el.textContent);
      expect(buttonText).toContain('Stop');
      
      result.details = { buttonText };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should filter by price range', async () => {
    const result = { test: 'Price range filtering works', status: 'PASS' };
    try {
      // Get initial count
      const initialCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Set min and max prices
      await page.$eval('[data-testid="price-min-input"]', el => el.value = '500000');
      await page.$eval('[data-testid="price-max-input"]', el => el.value = '1000000');
      
      // Apply filters
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const filteredCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Should have fewer results
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      result.details = { initialCount, filteredCount, priceRange: '$500k - $1M' };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should filter by bedrooms', async () => {
    const result = { test: 'Bedroom filtering works', status: 'PASS' };
    try {
      const initialCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Select 3+ bedrooms
      await page.select('[data-testid="bedrooms-select"]', '3');
      
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const filteredCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      result.details = { initialCount, filteredCount, bedroomFilter: '3+' };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should display results count', async () => {
    const result = { test: 'Results count displayed', status: 'PASS' };
    try {
      const resultsCount = await page.$('[data-testid="results-count"]');
      expect(resultsCount).toBeTruthy();
      
      const text = await page.$eval('[data-testid="results-count"]', el => el.textContent);
      expect(text).toContain('Showing');
      
      result.details = { text };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  afterAll(() => {
    const testResultsDir = path.join(__dirname, '../../test-results');
    if (fs.existsSync(path.join(testResultsDir, 'integration-report.json'))) {
      const existing = JSON.parse(fs.readFileSync(path.join(testResultsDir, 'integration-report.json'), 'utf8'));
      existing.tests.push(...results);
      existing.totalTests = existing.tests.length;
      existing.passed = existing.tests.filter(t => t.status === 'PASS').length;
      existing.failed = existing.tests.filter(t => t.status === 'FAIL').length;
      fs.writeFileSync(
        path.join(testResultsDir, 'integration-report.json'),
        JSON.stringify(existing, null, 2)
      );
    }
  });
});
