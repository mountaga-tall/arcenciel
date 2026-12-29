const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
test('PWA manifest has expected settings and local icons', () => {
  assert.equal(manifest.lang, 'fr');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 1);
  for (const icon of manifest.icons) {
    const file = path.resolve(root, icon.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(file), 'Missing PWA icon: ' + icon.src);
  }
});
test('service-worker precache entries all exist', () => {
  const match = worker.match(/const CORE_ASSETS = \[([\s\S]*?)\];/);
  assert.ok(match, 'CORE_ASSETS list missing');
  const assets = [...match[1].matchAll(/["']([^"']+)["']/g)].map(item => item[1]);
  assert.ok(assets.length >= 8);
  for (const asset of assets) {
    const file = path.resolve(root, asset.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(file), 'Missing precache asset: ' + asset);
  }
  assert.match(worker, /arc-en-ciel-logo-single-20261229-1/);
});
test('homepage links manifest, SVG favicon and deferred app script', () => {
  assert.match(html, /rel=["']manifest["'][^>]+manifest\.webmanifest/);
  assert.match(html, /rel=["']icon["'][^>]+assets\/icon\.svg\?v=20261229-single-emblem/);
  assert.equal([...html.matchAll(/<script\b[^>]*src=["'][^"']*app\.js[^"']*["'][^>]*>/gi)].length, 1);
  assert.match(html, /app\.js\?v=20261229-single-emblem["'][^>]*defer/);
});
