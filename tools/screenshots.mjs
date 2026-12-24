// Takes the pictures for the readme from the free edition: npm run build:lite && node tools/screenshots.mjs
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url)),
  browser = await chromium.launch({ executablePath: process.env.CHROME || undefined }),
  page = await browser.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 1.5 }),
  shot = name => page.screenshot({ path: `${root}docs/images/${name}.jpg`, type: 'jpeg', quality: 82 });
await page.goto(pathToFileURL(root + 'dist/lite.html') + '?fresh');
await page.waitForSelector('body[data-ready]');
await page.waitForTimeout(3000);
await shot('templates');
await page.click('#cards figure[data-id=arrive] .card');
await page.waitForTimeout(1500);
await shot('editor');
await page.click('#views [data-view=check]');
await page.waitForTimeout(1500);
await shot('check');
await browser.close();
