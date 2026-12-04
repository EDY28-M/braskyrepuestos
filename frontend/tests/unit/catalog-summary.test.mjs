import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeCatalog } from '../../src/features/catalogSummary.js';

test('publication states partition all products, including inactive products without images', () => {
  const { stats, categories } = summarizeCatalog([
    { categoryName: 'Motor', isActive: true, imagen2: '/image.webp', isFeatured: true },
    { categoryName: 'Motor', isActive: false, imagenPrincipal: '/image.webp' },
    { categoryName: 'Motor', isActive: false },
    { categoryName: '  ', isActive: true },
  ]);
  assert.deepEqual(stats, { total: 4, published: 1, unpublished: 1, drafts: 2, featured: 1 });
  assert.equal(categories.find(c => c.name === 'Sin categoría').drafts, 1);
  assert.equal(stats.published + stats.unpublished + stats.drafts, stats.total);
});

test('grouped chart preserves totals and all publication states beyond six categories', () => {
  const products = Array.from({ length: 12 }, (_, i) => ({ categoryName: `Categoría ${i}`, isActive: i % 2 === 0, imagenPrincipal: i % 3 ? '/image.webp' : null }));
  const { stats, categories, chartCategories } = summarizeCatalog(products);
  assert.equal(categories.length, 12);
  assert.equal(chartCategories.length, 7);
  assert.equal(chartCategories.at(-1).name, 'Otras categorías');
  for (const key of ['total', 'published', 'unpublished', 'drafts']) {
    assert.equal(chartCategories.reduce((sum, c) => sum + c[key], 0), stats[key]);
  }
});

test('empty inventory has zero counts and no artificial chart values', () => {
  const { stats, categories, chartCategories } = summarizeCatalog([]);
  assert.deepEqual(Object.values(stats), [0, 0, 0, 0, 0]);
  assert.deepEqual(categories, []);
  assert.deepEqual(chartCategories, []);
});
