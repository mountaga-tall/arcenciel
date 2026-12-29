const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const css = fs.readFileSync(path.join(process.cwd(), 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(process.cwd(), 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
const svg = fs.readFileSync(path.join(process.cwd(), 'assets/icon.svg'), 'utf8');
test('stylesheet syntax and source cleanliness', () => {
  assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length);
  assert.doesNotMatch(css, /\/\*[\s\S]*?\*\//);
  assert.doesNotMatch(css, /\b(TODO|FIXME|XXX|DEBUG|DUMMY|TEMP)\b/i);
  assert.ok((css.match(/\{/g) || []).length < 500);
});
test('header, hero and footer each use the same single SVG emblem', () => {
  const references = [...html.matchAll(/<img[^>]*src=["']\.\/assets\/icon\.svg\?v=20261229-single-emblem["'][^>]*>/g)];
  assert.equal(references.length, 3);
  assert.equal((html.match(/class=["']hero-logo["']/g) || []).length, 1);
  assert.equal((html.match(/class=["']brand["']/g) || []).length, 1);
  const start = html.indexOf('<div class="logo-stage"');
  const end = html.indexOf('</div>\n        <div class="hero-brand-caption">', start);
  const stage = html.slice(start, end);
  assert.equal((stage.match(/<img\b/g) || []).length, 1);
  assert.doesNotMatch(stage, /logo-orbit-dot/);
  assert.doesNotMatch(svg, /<linearGradient id="rim"/);
  assert.doesNotMatch(svg, /<circle[^>]+fill=["']#fff["']/i);
  assert.match(svg, /r="237" fill="url\(#spectrum\)"/);
});
test('the logo has no second CSS image, contour or orbital animation', () => {
  assert.doesNotMatch(css, /\.logo-stage:before\s*\{/);
  assert.doesNotMatch(css, /\.logo-stage:after\s*\{/);
  assert.doesNotMatch(css, /\.hero-visual:(?:before|after)/);
  assert.doesNotMatch(css, /\.logo-orbit-dot/);
  assert.doesNotMatch(css, /@keyframes logo-ring-spin/);
  assert.doesNotMatch(css, /\.logo-stage:(?:before|after)/);
  assert.match(css, /\.logo-stage \.hero-logo\{[^}]*animation:logo-single-float/);
  assert.match(css, /@keyframes logo-single-float/);
  assert.match(css, /prefers-reduced-motion\s*:\s*reduce/);
  assert.match(css, /\.brand img\{[^}]*background:transparent;box-shadow:none/);
  assert.match(css, /\.footer-brand img\{[^}]*background:transparent;box-shadow:none/);
});
test('mobile hamburger is visible and connected to accessible navigation', () => {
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
test('WhatsApp rainbow halo appears only after page scroll', () => {
  assert.match(app, /document\.body\.classList\.toggle\("has-scrolled", hasScrolled\)/);
  assert.match(css, /body\.has-scrolled \.whatsapp-float:before\{opacity:1/);
  assert.match(css, /@keyframes whatsapp-rainbow-ring/);
});
test('hero promise badge stays in the logo stage and responsive area', () => {
  assert.match(html, /class=["']logo-stage["'][\s\S]*?class=["']hero-stamp["']/);
  assert.match(css, /\.logo-stage \.hero-stamp\{[^}]*right:-12px[^}]*aspect-ratio:1/);
  assert.match(css, /@media\(max-width:760px\)[\s\S]*?\.hero-visual\{position:relative;inset:auto;display:flex;[^}]*width:100%;max-width:420px/);
});
