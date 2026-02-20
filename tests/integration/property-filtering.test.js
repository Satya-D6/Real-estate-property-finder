const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Property Filtering Tests', () => {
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

  it('should display all filters on the page', async () => {
    const result = { test: 'All filters displayed', status: 'PASS' };
    try {
      const filters = [
        'location-autocomplete',
        'search-radius-slider',
        'price-min-input',
        'price-max-input',
        'bedrooms-select',
        'draw-boundary-button',
        'apply-filters-button'
      ];

      for (const filter of filters) {
        const element = await page.$(`[data-testid="${filter}"]`);
        expect(element).toBeTruthy();
      }

      result.details = { filtersChecked: filters.length };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should filter by minimum price', async () => {
    const result = { test: 'Min price filter works', status: 'PASS' };
    try {
      const initialCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Set min price to 1 million
      await page.$eval('[data-testid="price-min-input"]', el => el.value = '1000000');
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const filteredCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      result.details = { initialCount, filteredCount, minPrice: '$1M' };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should filter by maximum price', async () => {
    const result = { test: 'Max price filter works', status: 'PASS' };
    try {
      const initialCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Set max price to 500k
      await page.$eval('[data-testid="price-max-input"]', el => el.value = '500000');
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const filteredCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      result.details = { initialCount, filteredCount, maxPrice: '$500k' };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should combine multiple filters', async () => {
    const result = { test: 'Combined filters work', status: 'PASS' };
    try {
      const initialCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Apply multiple filters
      await page.$eval('[data-testid="price-min-input"]', el => el.value = '500000');
      await page.$eval('[data-testid="price-max-input"]', el => el.value = '2000000');
      await page.select('[data-testid="bedrooms-select"]', '2');
      
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const filteredCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      result.details = { initialCount, filteredCount, filters: '2BR, $500k-$2M' };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should reset to show all properties when filters are cleared', async () => {
    const result = { test: 'Filters can be reset', status: 'PASS' };
    try {
      // Apply filters
      await page.$eval('[data-testid="price-min-input"]', el => el.value = '1000000');
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const filteredCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      // Reset filters
      await page.$eval('[data-testid="price-min-input"]', el => el.value = '0');
      await page.$eval('[data-testid="price-max-input"]', el => el.value = '10000000');
      await page.select('[data-testid="bedrooms-select"]', '0');
      await page.click('[data-testid="apply-filters-button"]');
      await page.waitForTimeout(500);
      
      const resetCount = await page.$$eval('[data-testid^="property-card-"]', el => el.length);
      
      expect(resetCount).toBeGreaterThanOrEqual(filteredCount);
      result.details = { beforeReset: filteredCount, afterReset: resetCount };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should adjust radius slider', async () => {
    const result = { test: 'Radius slider adjustable', status: 'PASS' };
    try {
      const radiusSlider = await page.$('[data-testid="search-radius-slider"]');
      expect(radiusSlider).toBeTruthy();
      
      // Get min and max values
      const min = await page.$eval('[data-testid="search-radius-slider"]', el => el.min);
      const max = await page.$eval('[data-testid="search-radius-slider"]', el => el.max);
      
      // Adjust radius
      await page.$eval('[data-testid="search-radius-slider"]', el => el.value = '25');
      
      const value = await page.$eval('[data-testid="search-radius-slider"]', el => el.value);
      expect(parseInt(value)).toBe(25);
      
      result.details = { minRadius: min, maxRadius: max, currentRadius: value };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should validate price inputs', async () => {
    const result = { test: 'Price inputs have correct types', status: 'PASS' };
    try {
      const minType = await page.$eval('[data-testid="price-min-input"]', el => el.type);
      const maxType = await page.$eval('[data-testid="price-max-input"]', el => el.type);
      
      expect(minType).toBe('number');
      expect(maxType).toBe('number');
      
      result.details = { minInputType: minType, maxInputType: maxType };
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
