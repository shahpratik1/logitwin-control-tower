import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

console.log('=== NAVIGATING TO DASHBOARD ===');
await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

// Check body background
const bodyBg = await page.evaluate(() => {
  return window.getComputedStyle(document.body).backgroundColor;
});
console.log('BODY_BG_COLOR:', bodyBg);

// Check outer div background (the one with bg-gradient-mesh)
const outerDivBg = await page.evaluate(() => {
  const outer = document.querySelector('div.min-h-screen');
  if (!outer) return 'NOT_FOUND';
  return window.getComputedStyle(outer).backgroundImage + ' | ' + window.getComputedStyle(outer).backgroundColor;
});
console.log('OUTER_DIV_BG:', outerDivBg);

// Check ALL elements with gradient backgrounds
const allGradientBg = await page.evaluate(() => {
  const all = document.querySelectorAll('*');
  const results = [];
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    const bgImg = window.getComputedStyle(el).backgroundImage;
    if (bgImg && bgImg !== 'none' && bgImg.includes('gradient')) {
      results.push({
        tag: el.tagName,
        className: el.className ? el.className.substring(0, 80) : '',
        bgImg: bgImg.substring(0, 120),
      });
    }
  }
  return results;
});
console.log('ALL_GRADIENT_BG_ELEMENTS:', allGradientBg.length);
allGradientBg.forEach((e, i) => console.log(`  ${i}: <${e.tagName}> ${e.className} | ${e.bgImg}`));

// Check main container centering
const mainStyle = await page.evaluate(() => {
  const main = document.querySelector('main');
  if (!main) return null;
  const cs = window.getComputedStyle(main);
  return {
    maxWidth: cs.maxWidth,
    marginLeft: cs.marginLeft,
    marginRight: cs.marginRight,
    display: cs.display,
    width: cs.width,
  };
});
console.log('MAIN_CONTAINER:', JSON.stringify(mainStyle));

// Check grid sections
const gridInfo = await page.evaluate(() => {
  const grids = document.querySelectorAll('[class*="grid-cols"]');
  return Array.from(grids).map(g => ({
    className: g.className.substring(0, 150),
    children: g.children.length,
  }));
});
console.log('GRID_SECTIONS:');
gridInfo.forEach((g, i) => console.log(`  Grid ${i}:`, g.className, '| children:', g.children));

// Check map section
const mapSection = await page.evaluate(() => {
  const els = document.querySelectorAll('[class*="bg-gradient-to-br"]');
  return Array.from(els).map(el => ({
    className: el.className ? el.className.substring(0, 100) : '',
    bgImg: window.getComputedStyle(el).backgroundImage.substring(0, 120),
  }));
});
console.log('GRADIENT_TO_BR_ELEMENTS:', mapSection.length);
mapSection.forEach((e, i) => console.log(`  ${i}: ${e.className} | ${e.bgImg}`));

// Check element position on screen
const position = await page.evaluate(() => {
  const main = document.querySelector('main');
  const rect = main.getBoundingClientRect();
  const vw = window.innerWidth;
  return {
    viewportWidth: vw,
    elementLeft: Math.round(rect.left),
    elementRight: Math.round(rect.right),
    elementWidth: Math.round(rect.width),
    expectedCenterLeft: Math.round((vw - rect.width) / 2),
    isCentered: Math.abs(rect.left - (vw - rect.width) / 2) < 5,
  };
});
console.log('POSITION:', JSON.stringify(position));

// Check computed margin more carefully
const marginCheck = await page.evaluate(() => {
  const main = document.querySelector('main');
  const cs = window.getComputedStyle(main);
  return {
    marginLeft: cs.marginLeft,
    marginRight: cs.marginRight,
    maxWidth: cs.maxWidth,
    width: cs.width,
    display: cs.display,
    boxSizing: cs.boxSizing,
    paddingLeft: cs.paddingLeft,
    paddingRight: cs.paddingRight,
  };
});
console.log('MARGIN_DETAILS:', JSON.stringify(marginCheck));

await browser.close();