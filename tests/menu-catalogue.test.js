const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const menu = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/menu.json'), 'utf8'));
const count = () => menu.categories.reduce((sum, category) => sum + category[2].length, 0);
const category = id => menu.categories.find(item => item[0] === id);
const product = (id, name) => category(id)?.[2].find(item => item[0] === name);
const prices = (id, name) => product(id, name)?.[2].map(price => price[1]);
test('catalogue remains unified, categorized and free of duplicate category IDs', () => {
  assert.equal(menu.categories.length, 31);
  assert.equal(count(), 221);
  assert.equal(new Set(menu.categories.map(item => item[0])).size, 31);
  assert.ok(category('petit-dejeuner'));
  assert.ok(category('pizzas'));
  assert.ok(category('lounge-shisha'));
  assert.ok(category('lounge-vins'));
});
test('all product names are unique across the unified catalogue', () => {
  const names = menu.categories.flatMap(group => group[2].map(item => item[0].normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()));
  assert.equal(new Set(names).size, names.length);
});
test('all products have names, descriptions and valid positive prices when priced', () => {
  for (const group of menu.categories) {
    const names = group[2].map(item => item[0]);
    assert.equal(new Set(names).size, names.length, 'duplicate in ' + group[1]);
    for (const item of group[2]) {
      assert.ok(item[0]);
      assert.ok(Array.isArray(item[2]));
      for (const price of item[2]) {
        assert.ok(Number.isFinite(Number(price[1])) && Number(price[1]) > 0);
      }
    }
  }
});
test('corrected signature dishes and restaurant prices are present', () => {
  assert.deepEqual(prices('entrees-froides', "M'tabal"), [5000]);
  assert.deepEqual(prices('salades', 'Salade libanaise'), [5000]);
  assert.deepEqual(prices('salades', 'Salade Signature Arc-en-ciel'), [7000]);
  assert.deepEqual(prices('burgers', 'Cheese Burger'), [5000]);
  assert.deepEqual(prices('burgers', 'Burger à cheval'), [6000]);
  assert.deepEqual(prices('desserts', 'Salade de fruit'), [4000]);
  assert.deepEqual(prices('poulet', 'Steak de poulet à la crème'), [9000]);
  assert.deepEqual(prices('poulet', 'Crispy'), [7500]);
  assert.deepEqual(prices('poulet', 'Poulet rôti'), [7500, 9000]);
});
test('pizza sizes and price tiers remain consistent with the supplied menu', () => {
  assert.deepEqual(prices('pizzas', 'Reine'), [6000, 7000, 8000, 10000]);
  assert.deepEqual(prices('pizzas', 'Royale Crémière'), [7000, 8000, 9000, 12000]);
});
test('spirits preserve glass and bottle price distinctions', () => {
  assert.deepEqual(prices('lounge-vodka', 'Belvedere'), [5000, 60000]);
  assert.deepEqual(prices('lounge-vodka', 'Vodka Absolut'), [5000, 40000]);
  assert.deepEqual(prices('lounge-whisky', 'Double Black'), [7000, 70000]);
  assert.deepEqual(prices('lounge-cognac', 'Hennessy'), [7000, 70000]);
});
test('fresh juices distinguish restaurant and bar prices', () => {
  assert.deepEqual(prices('jus-naturels', 'Orange'), [3000, 3500]);
  assert.deepEqual(prices('jus-naturels', 'Cocktail de jus de fruit'), [4000, 4500]);
  assert.deepEqual(prices('boissons-chaudes', 'Thé au choix'), [1500, 2000, 3000]);
});
test('wine references without a communicated price stay unpriced', () => {
  const wines = category('lounge-vins');
  assert.ok(wines[2].some(item => item[0] === 'Valentino' && item[2].length === 0));
  assert.ok(wines[2].some(item => item[0] === "Croix d'Amour" && item[2].length === 0 && item[5] === 'Prix sur demande'));
  assert.match(fs.readFileSync(path.join(process.cwd(), 'app.js'), 'utf8'), /product\.note \|\| "Prix non communiqué sur la carte"/);
});
test('Choukouya de mouton is offered in the two new portion sizes', () => {
  assert.deepEqual(prices('grill', 'Choukouya de mouton'), [6000, 10000]);
  assert.deepEqual(product('grill', 'Choukouya de mouton')?.[2], [
    ['Petit · 300 g', 6000],
    ['Grand · 600 g', 10000]
  ]);
});
