/**
 * Mobile overflow audit for Terre de Mistral static pages.
 * Usage: npx playwright install chromium && node scripts/mobile-overflow-audit.mjs
 */
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PAGES = [
  'index.html',
  'le-domaine-viticole.html',
  'restaurant.html',
  'bar-a-tapas.html',
  'oenotourisme.html',
  'evenements.html',
  'le-moulin.html',
  'contact-reservation.html',
  'mentions-legales.html',
  'politique-confidentialite.html',
];
const WIDTHS = [375, 390, 414, 430];

const OVERFLOW_SNIPPET = `(() => {
  const vw = window.innerWidth;
  return [...document.querySelectorAll('*')]
    .map(el => {
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName,
        className: String(el.className || '').slice(0, 80),
        id: el.id || '',
        text: (el.innerText || el.alt || '').slice(0, 80),
        left: Math.round(r.left),
        right: Math.round(r.right),
        width: Math.round(r.width),
        overflowRight: Math.round(r.right - vw),
        overflowLeft: Math.round(0 - r.left),
      };
    })
    .filter(x => x.width > 0 && (x.right > vw + 1 || x.left < -1))
    .sort((a, b) => Math.max(b.overflowRight, b.overflowLeft) - Math.max(a.overflowRight, a.overflowLeft))
    .slice(0, 8);
})()`;

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const failures = [];

  for (const file of PAGES) {
    const url = 'file:///' + path.join(ROOT, file).replace(/\\/g, '/');
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(800);

      const docOverflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        ok: document.documentElement.scrollWidth <= window.innerWidth,
      }));

      const offenders = await page.evaluate(OVERFLOW_SNIPPET);

      if (!docOverflow.ok || offenders.length) {
        failures.push({ file, width, docOverflow, offenders });
      }
    }
  }

  await browser.close();

  if (!failures.length) {
    console.log('PASS: no horizontal overflow detected on any page/width.');
    return;
  }

  console.log('FAILURES:', failures.length);
  for (const f of failures) {
    console.log('\n---', f.file, '@', f.width + 'px', '---');
    console.log('scrollWidth:', f.docOverflow.scrollWidth, 'innerWidth:', f.docOverflow.innerWidth);
    for (const o of f.offenders) {
      console.log(`  ${o.tag}.${o.className} overflow L:${o.overflowLeft} R:${o.overflowRight} w:${o.width} "${o.text.slice(0, 40)}"`);
    }
  }
  process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
