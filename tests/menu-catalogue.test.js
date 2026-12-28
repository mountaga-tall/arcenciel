const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const restaurant = JSON.parse(fs.readFileSync(path.join(root, 'data/restaurant-menu.json'), 'utf8'));
const lounge = JSON.parse(fs.readFileSync(path.join(root, 'data/lounge-menu.json'), 'utf8'));
const count = menu => menu.categories.reduce((sum, category) => sum + category[2].length, 0);
const category = (menu, id) => menu.categories.find(item => item[0] === id);
const product = (group, name) => group[2].find(item => item[0] === name);

test('catalogue totals are preserved', () => {
  assert.equal(restaurant.categories.length, 21);
  assert.equal(count(restaurant), 148);
  assert.equal(lounge.categories.length, 12);
  assert.equal(count(lounge), 79);
  assert.equal(count(restaurant) + count(lounge), 227);
});

test('category IDs and product names are unique', () => {
  for (const menu of [restaurant, lounge]) {
    const ids = menu.categories.map(item => item[0]);
    assert.equal(new Set(ids).size, ids.length);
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
  }
});

test('vodka, whisky and cognac are distinct categories with exact prices', () => {
  const vodka = category(lounge, 'vodka');
  assert.ok(vodka && category(lounge, 'whisky') && category(lounge, 'cognac'));
  assert.deepEqual(product(vodka, 'Belvedere')[2], [['Verre (T)', 5000], ['Bouteille (B)', 60000]]);
  assert.deepEqual(product(vodka, 'Vodka Absolut')[2], [['Verre (T)', 5000], ['Bouteille (B)', 40000]]);
});

test('fresh juice varieties are individual items at the supplied prices', () => {
  const juices = category(restaurant, 'jus-naturels');
  const expected = {
    Orange: 2500, Ananas: 2500, Mangue: 2500, Passion: 2500,
    Pomme: 3500, Carotte: 3500, 'Cocktail de jus de fruit': 3500,
    'Banane au lait et miel': 3500, 'Jus de bissap': 2500,
    'Jus de gingembre': 2500
  };
  for (const [name, amount] of Object.entries(expected)) {
    assert.equal(product(juices, name)[2][0][1], amount, name);
  }
});

test('wines without supplied prices remain unpriced', () => {
  const wines = category(lounge, 'vins');
  assert.deepEqual(
    wines[2].filter(item => item[2].length === 0).map(item => item[0]),
    ['Valentino', 'San Simon', 'Chamberi', 'Bleu de Mer', 'Gris', 'Souledre', 'Calvet Ice', 'Baron Brut ou Demi-Sec', "Croix d'Amour"]
  );
});
