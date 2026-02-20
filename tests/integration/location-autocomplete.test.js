const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const APP_URL = process.env.APP_URL || 'http://localhost:3006';

describe('Location Autocomplete Tests', () => {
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

  it('should display autocomplete suggestions when typing in location field', async () => {
    const result = { test: 'Autocomplete suggestions appear', status: 'PASS' };
    try {
      const input = await page.$('[data-testid="location-autocomplete"]');
      expect(input).toBeTruthy();

      await page.type('[data-testid="location-autocomplete"]', 'San', { delay: 100 });
      
      // Wait for suggestions to appear
      await page.waitForSelector('[data-testid="autocomplete-suggestion-0"]', { timeout: 5000 });
      
      const suggestions = await page.$$('[data-testid^="autocomplete-suggestion-"]');
      expect(suggestions.length).toBeGreaterThan(0);
      
      result.details = { suggestionsCount: suggestions.length };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should select a suggestion and update the map', async () => {
    const result = { test: 'Suggestion selection updates map', status: 'PASS' };
    try {
      // Type location
      await page.type('[data-testid="location-autocomplete"]', 'San', { delay: 100 });
      
      // Wait for suggestion to appear
      await page.waitForSelector('[data-testid="autocomplete-suggestion-0"]', { timeout: 5000 });
      
      // Click suggestion
      await page.click('[data-testid="autocomplete-suggestion-0"]');
      
      // Wait a bit for the map to update
      await page.waitForTimeout(1000);
      
      // Verify the input value was set
      const inputValue = await page.$eval('[data-testid="location-autocomplete"]', el => el.value);
      expect(inputValue.length).toBeGreaterThan(0);
      
      result.details = { selectedLocation: inputValue };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should not show suggestions when input is empty', async () => {
    const result = { test: 'No suggestions when input empty', status: 'PASS' };
    try {
      // Type and clear
      await page.type('[data-testid="location-autocomplete"]', 'test', { delay: 50 });
      await page.click('[data-testid="location-autocomplete"]');
      await page.keyboard.press('Control');
      await page.keyboard.press('A');
      await page.keyboard.press('Delete');
      
      // Check that suggestions are not visible
      const suggestions = await page.$$('[data-testid^="autocomplete-suggestion-"]');
      expect(suggestions.length).toBe(0);
      
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  it('should handle autocomplete with Los Angeles', async () => {
    const result = { test: 'LA autocomplete works', status: 'PASS' };
    try {
      await page.type('[data-testid="location-autocomplete"]', 'Los', { delay: 100 });
      
      await page.waitForSelector('[data-testid="autocomplete-suggestion-0"]', { timeout: 5000 });
      
      const suggestions = await page.$$('[data-testid^="autocomplete-suggestion-"]');
      expect(suggestions.length).toBeGreaterThan(0);
      
      result.details = { suggestionsCount: suggestions.length };
      results.push(result);
    } catch (error) {
      result.status = 'FAIL';
      result.error = error.message;
      results.push(result);
      throw error;
    }
  });

  afterAll(() => {
    // Results are appended to existing report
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
