/// <reference lib="dom" />
import puppeteer, { Browser, Page } from 'puppeteer';
import Tesseract from 'tesseract.js';
import fs from 'fs';
import path from 'path';
import { SCRAP_URL } from '../constants';
import { ENVIRONMENT } from '../../../../../../config';
import { NODE_ENV } from '../../../../../../types';

export class CALScraper {
  private static readonly URL = SCRAP_URL;
  private browser: Browser | null = null;

  async verifyLicense(licenseNumber: string): Promise<boolean> {
    try {
      this.browser = await puppeteer.launch({
        headless: true,
        executablePath:
          ENVIRONMENT === NODE_ENV.PRODUCTION ? '/usr/bin/chromium-browser' : undefined,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
        ],
        timeout: 10000,
      });
      const page = await this.browser.newPage();
      await page.goto(CALScraper.URL);

      let formExists = await this.checkFormExists(page);

      if (!formExists) {
        const navigated = await this.navigateToSearchByRegistration(page);
        if (!navigated) return false;
        formExists = await this.checkFormExists(page);
      }

      if (!formExists) return false;

      return await this.processForm(page, licenseNumber);
    } catch {
      return false;
    } finally {
      if (this.browser) {
        await this.browser.close();
      }
    }
  }

  private async checkFormExists(page: Page): Promise<boolean> {
    return page.evaluate(() => {
      /* eslint-disable no-undef */
      const divs = Array.from(document.querySelectorAll('div.form-group'));
      for (const div of divs) {
        const label = div.querySelector('label');
        const input = div.querySelector('input[name="nroCAL"]');
        if (
          label?.textContent?.includes('Número de colegiatura') &&
          (input as HTMLInputElement)?.placeholder === 'ingresar CAL'
        ) {
          return true;
        }
      }
      return false;
      /* eslint-enable no-undef */
    });
  }

  private async navigateToSearchByRegistration(page: Page): Promise<boolean> {
    const buttonFound = await page.evaluate(() => {
      /* eslint-disable no-undef */
      const buttons = Array.from(document.querySelectorAll('button.btn_cal'));
      for (const button of buttons) {
        if (button.textContent?.includes('Búsqueda por colegiatura')) {
          return true;
        }
      }
      return false;
      /* eslint-enable no-undef */
    });

    if (buttonFound) {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle0' }),
        page.click('button.btn_cal'),
      ]);
      return true;
    }
    return false;
  }

  private async processForm(page: Page, licenseNumber: string): Promise<boolean> {
    try {
      await page.type('input[name="nroCAL"]', licenseNumber, { delay: 50 });

      const captchaText = await this.solveCaptcha(page);
      if (!captchaText) return false;

      await page.type('input[name="nroCaptcha"]', captchaText, { delay: 50 });

      await page.waitForSelector('button.btn.btn-primary.btn-flat');

      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle0' }),
        page.click('button.btn.btn-primary.btn-flat'),
      ]);

      const data = await page.evaluate(() => {
        /* eslint-disable no-undef */
        const groups = Array.from(document.querySelectorAll('.form-group'));
        return groups.map((group) => {
          const label = (group.querySelector('label') as HTMLElement)?.innerText.trim();
          const value = (group.querySelector('input') as HTMLInputElement)?.value.trim();
          return { label, value };
        });
        /* eslint-enable no-undef */
      });

      return data.find((item) => item.label === 'Estado')?.value === 'HABILITADO';
    } catch {
      return false;
    }
  }

  private async solveCaptcha(page: Page): Promise<string | null> {
    const captchaElement = await page.$('img[src*="captcha.php"]');
    if (!captchaElement) return null;

    const folderPath = path.resolve('tmp');
    try {
      await fs.promises.mkdir(folderPath, { recursive: true });
    } catch {
      // ignore if exists
    }

    const filePath = path.join(folderPath, `captcha_${Date.now()}.png`);

    try {
      await captchaElement.screenshot({ path: filePath });
      const {
        data: { text },
      } = await Tesseract.recognize(filePath, 'eng');
      return text.trim();
    } catch {
      return null;
    } finally {
      await fs.promises.unlink(filePath).catch(() => {});
    }
  }
}
