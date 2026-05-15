/* eslint-disable */
import { CALScraper } from '.';

async function testScraping() {
  const licenseNumber = '48721'; // Known valid number from original test
  const scraper = new CALScraper();

  console.log('Starting scraping test...');
  try {
    const result = await scraper.verifyLicense(licenseNumber);
    console.log('Scraping result:', result);
  } catch (error) {
    console.error('Scraping failed:', error);
  }
}

testScraping();
