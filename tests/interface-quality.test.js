const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const css = fs.readFileSync(path.join(process.cwd(), 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(process.cwd(), 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
test('the consolidated stylesheet has balanced rules and no comments or debug markers', () => {
  assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length);
  assert.doesNotMatch(css, /\/\*[\s\S]*?\*\//);
  assert.doesNotMatch(css, /\b(TODO|FIXME|XXX|DEBUG|DUMMY|TEMP)\b/i);
  assert.ok((css.match(/\{/g) || []).length < 500);
});
test('homepage logo animation respects reduced motion preferences', () => {
  assert.match(css, /\.logo-stage\{[\s\S]*?place-items:center/);
  assert.match(css, /\.logo-stage \.hero-logo\{[\s\S]*?object-fit:contain/);
  assert.match(css, /@keyframes logo-ring-spin/);
  assert.match(css, /@keyframes logo-float-refined/);
  assert.match(css, /\.hero-visual:before,.hero-visual:after\{content:none!important/);
  assert.match(css, /prefers-reduced-motion\s*:\s*reduce/);
  assert.match(html, /class=["']hero-logo["']/);
});
test('mobile hamburger is accessible and connected to navigation logic', () => {
  assert.match(html, /id=["']menu-toggle["'][\s\S]*?<span><\/span><span><\/span><span><\/span>/);
  assert.match(html, /aria-expanded=["']false["']/);
  assert.match(css, /\.menu-toggle\[aria-expanded=["']true["']\]/);
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(app, /function setNavigationOpen\(open\)/);
  assert.match(app, /setNavigationOpen\(open\)/);
});
test('category rail is compact, horizontally scrollable and has two working arrows', () => {
  assert.match(html, /id=["']category-prev["']/);
  assert.match(html, /id=["']category-next["']/);
  assert.ok(css.includes(".category-filters{display:flex;align-items:center;flex-wrap:nowrap"));
  assert.ok(css.includes("min-width:0;overflow-x:auto;overflow-y:hidden"));
  assert.match(css, /\.category-rail\{[^}]*grid-template-columns:30px minmax\(0,1fr\) 30px/);
  assert.match(app, /function scrollCategoryRail\(direction\)/);
  assert.match(app, /syncCategoryArrows\(\)/);
});
test('menu, cart, WhatsApp and PWA behaviours remain wired', () => {
  for (const token of [
    'function renderCategoryFilters()', 'function renderMenu()', 'function addToCart(',
    'function renderCart()', 'function changeQuantity(', 'function handleCheckout(',
    'https://wa.me/', 'function registerServiceWorker()'
  ]) assert.ok(app.includes(token), 'Missing application hook: ' + token);
  assert.doesNotMatch(app, /console\.(?:log|debug|warn|error)\s*\(/);
  assert.doesNotMatch(app, /^\s*\/\//m);
  assert.doesNotMatch(app, /\/\*[\s\S]*?\*\//);
});
test('logo has no white backing or white frame and WhatsApp shows a rainbow halo after scrolling', () => {
  assert.match(css, /\.logo-stage:after\{content:none!important/);
  assert.match(css, /\.logo-stage \.hero-logo\{[^}]*clip-path:none/);
  assert.match(css, /\.logo-stage \.logo-halo\{display:none!important/);
  assert.match(app, /document\.body\.classList\.toggle\("has-scrolled", hasScrolled\)/);
  assert.match(css, /body\.has-scrolled \.whatsapp-float:before\{opacity:1/);
  assert.match(css, /@keyframes whatsapp-rainbow-ring/);
});
test('hero promise badge stays attached to the emblem and inside the responsive visual area', () => {
  const stageStart = html.indexOf('<div class="logo-stage"');
  const stageEnd = html.indexOf('</div>\n        <div class="hero-brand-caption">', stageStart);
  assert.ok(stageStart >= 0 && stageEnd > stageStart, 'Logo stage markup missing');
  assert.match(html.slice(stageStart, stageEnd), /class="hero-stamp"/);
  assert.match(css, /\.logo-stage \.hero-stamp\{[^}]*right:-12px[^}]*aspect-ratio:1/);
  assert.match(css, /@media\(max-width:760px\)\{[\s\S]*?\.hero-visual\{position:relative;inset:auto;display:flex;width:100%;max-width:420px/);
});
test('hero logo uses the clean SVG emblem without the white backing ring', () => {
  const svg = fs.readFileSync(path.join(process.cwd(), 'assets/icon.svg'), 'utf8');
  assert.match(html, /src=["']\.\/assets\/icon\.svg\?v=20261229-visual-fix["'][^>]*class=["']hero-logo["']/);
  assert.doesNotMatch(svg, /<circle[^>]+fill=["']#fff["']/i);
  assert.match(svg, /r="224" fill="url\(#spectrum\)"/);
  assert.match(css, /\.logo-stage \.hero-logo\{[^}]*clip-path:none/);
});
