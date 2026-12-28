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
  assert.ok((css.match(/\{/g) || []).length < 420);
});

test('homepage logo animation respects reduced motion preferences', () => {
  assert.match(css, /\.hero-logo[^\{]*\{[^}]*animation:logo-float/);
  assert.match(css, /@keyframes logo-float/);
  assert.match(css, /@keyframes halo-pulse/);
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
