const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
function localTarget(fromFile, rawUrl) {
  let value = String(rawUrl || '').trim().replace(/&amp;/g, '&');
  if (!value || value.startsWith('#') || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return null;
  value = value.split('#', 1)[0].split('?', 1)[0];
  if (!value) return null;
  try { value = decodeURIComponent(value); } catch {}
  return path.normalize(value.startsWith('/')
    ? path.join(root, value.replace(/^\/+/, ''))
    : path.resolve(path.dirname(fromFile), value));
}
function existsAsPublishedPath(target) {
  if (!target.startsWith(root + path.sep) && target !== root) return false;
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  return fs.existsSync(target) && fs.statSync(target).isDirectory() &&
    fs.existsSync(path.join(target, 'index.html'));
}
test('homepage and 404 page contain no inline CSS, inline JS or HTML comments', () => {
  for (const file of ['index.html', '404.html']) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    assert.doesNotMatch(source, /\sstyle\s*=/i);
    assert.doesNotMatch(source, /<style\b/i);
    assert.doesNotMatch(source, /<script(?![^>]*\bsrc\s*=)[^>]*>/i);
    assert.doesNotMatch(source, /<!--[\s\S]*?-->/);
  }
});
test('all local HTML assets and navigation targets resolve', () => {
  const broken = [];
  for (const file of ['index.html', '404.html']) {
    const absolute = path.join(root, file);
    const source = fs.readFileSync(absolute, 'utf8');
    for (const match of source.matchAll(/\b(href|src|action)\s*=\s*(["'])(.*?)\2/gi)) {
      const target = localTarget(absolute, match[3]);
      if (target && !existsAsPublishedPath(target)) broken.push({file, attr:match[1], url:match[3]});
    }
  }
  assert.deepEqual(broken, [], 'Broken local references: ' + JSON.stringify(broken));
});
test('HTML IDs are unique and header logo, favicon and hamburger exist', () => {
  const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const ids = [...source.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
  assert.match(source, /rel=["']icon["'][^>]+assets\/icon\.svg\?v=20261229-single-emblem/i);
  assert.doesNotMatch(source, /rel=["']icon["'][^>]+logo-mark\.webp/i);
  assert.match(source, /class=["']brand["'][\s\S]*?assets\/icon\.svg\?v=20261229-single-emblem/);
  assert.match(source, /class=["']logo-stage["'][\s\S]*?src=["']\.\/assets\/icon\.svg\?v=20261229-single-emblem["'][\s\S]*?class=["']hero-logo["']/);
  assert.match(source, /class=["']hero-brand-caption["']/);
  assert.doesNotMatch(source, /id=["']category-select["']/);
  assert.match(source, /class=["']whatsapp-float["'][^>]*aria-label=/);
  assert.match(source, /class=["']whatsapp-float["'][\s\S]*?<svg[^>]+viewBox=/);
  assert.doesNotMatch(source.slice(source.indexOf('class="whatsapp-float"'), source.indexOf('</a>', source.indexOf('class="whatsapp-float"'))), /<span>/);
  assert.match(source, /id=["']menu-toggle["'][\s\S]*?<span><\/span><span><\/span><span><\/span>/);
  assert.equal([...source.matchAll(/<script\b[^>]*src=["'][^"']*app\.js[^"']*["'][^>]*>/gi)].length, 1, "app.js must only be loaded once");
  assert.match(source, /<script\b[^>]*src=["'][^"']*app\.js[^"']*["'][^>]*defer/);
  assert.match(source, /app\.js\?v=20261229-single-emblem/);
  assert.match(source, /styles\.css\?v=20261229-single-emblem/);
});
test('application source files do not contain empty code lines', () => {
  const files = [
    'index.html', 'styles.css', 'app.js', 'sw.js',
    'manifest.webmanifest', 'package.json',
    '.github/workflows/pages.yml',
    'tests/site-integrity.test.js',
    'tests/menu-catalogue.test.js',
    'tests/interface-quality.test.js',
    'tests/pwa.test.js'
  ];
  for (const file of files) {
    const lines = fs.readFileSync(path.join(root, file), 'utf8').split(/\r?\n/);
    const contentLines = lines.at(-1) === '' ? lines.slice(0, -1) : lines;
    assert.ok(contentLines.every(line => line.trim().length > 0), file + ' contains empty lines');
  }
});
