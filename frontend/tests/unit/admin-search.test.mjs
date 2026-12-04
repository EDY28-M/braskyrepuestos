import test from 'node:test';
import assert from 'node:assert/strict';
import { adminModules, searchAdmin, matchesProductSearch, matchingAdminFichaRows } from '../../src/features/adminSearch.js';
const products = [
  { id: 1, producto: 'Filtro de aceite', codigo: 'BK-00001', codigoComer: 'RP-1001', marcaNombre: 'Hyundai', categoryName: 'Motor' },
  { id: 2, producto: 'Filtro de aire', codigo: 'BK-00002', codigoComer: 'RP-1002', marcaNombre: 'Toyota', categoryName: 'Motor' },
];

test('module results ignore accents and respect permissions for sellers and unknown roles', () => {
  assert.ok(searchAdmin({ query: 'CATEGORIAS', role: 'Administrador' }).items.some(item => item.href === '/admin/categorias'));
  assert.deepEqual(searchAdmin({ query: 'usuarios', role: 'Vendedor', products }).items, []);
  assert.deepEqual(searchAdmin({ query: 'crear', role: 'Vendedor', products }).items, []);
  assert.ok(adminModules('Vendedor').every(item => item.href.startsWith('/vendedor/productos')));
  assert.deepEqual(adminModules('Desconocido'), []);
  assert.equal(searchAdmin({ query: 'Filtro', role: 'Desconocido', products }).productsTotal, 0);
});

test('product search matches either code with and without punctuation', () => {
  for (const query of ['BK-00001', 'bk00001', 'RP1001']) {
    const result = searchAdmin({ query, role: 'Administrador', products });
    assert.equal(result.productsTotal, 1);
    assert.equal(result.items[0].name, 'Filtro de aceite');
    assert.equal(new URL(result.items[0].href, 'http://local').searchParams.get('search'), 'BK-00001');
  }
});

test('product tokens use AND matching and seller destinations remain in their area', () => {
  const result = searchAdmin({ query: 'filtro HYUNDAI', role: 'Vendedor', products });
  assert.equal(result.productsTotal, 1);
  assert.ok(result.items[0].href.startsWith('/vendedor/productos?'));
  assert.equal(searchAdmin({ query: 'filtro inexistente', role: 'Administrador', products }).total, 0);
});

test('counts include all matches when only twelve products are shown', () => {
  const many = Array.from({ length: 30 }, (_, id) => ({ id, producto: `Repuesto ${id}`, codigo: `COD-${id}` }));
  const result = searchAdmin({ query: 'Repuesto', role: 'Administrador', products: many });
  assert.equal(result.productsTotal, 30);
  assert.equal(result.total, result.items.filter(item => item.kind === 'module').length + 30);
  assert.equal(result.items.filter(item => item.kind === 'product').length, 12);
});

test('empty queries and punctuation do not match every product', () => {
  assert.equal(searchAdmin({ query: '  ', role: 'Administrador', products }).total, 0);
  assert.equal(searchAdmin({ query: '---', role: 'Administrador', products }).productsTotal, 0);
});

test('list filtering shares code and accent normalization while preserving description and technical search', () => {
  const product = { producto: 'Kit de suspensión', codigo: 'BK-00001', descripcion: 'Transporte pesado', fichaTecnica: 'Medida: 25 mm' };
  assert.equal(matchesProductSearch(product, 'BK00001'), true);
  assert.equal(matchesProductSearch(product, 'kit suspension'), true);
  assert.equal(matchesProductSearch(product, 'pesado 25', true), true);
  assert.equal(matchesProductSearch(product, 'pesado', false), false);
  assert.equal(matchesProductSearch(product, 'kit inexistente', true), false);
});

test('global admin product search covers technical data and shows accent-insensitive matching rows', () => {
  const product = { id: 3, codigo: 'ABC-900', producto: 'Repuesto', descripcion: 'Transporte pesado', fichaTecnica: JSON.stringify([{ label: 'Aplicación', value: 'Transmisi\\u00f3n H100' }, { label: 'Código comercial', value: 'Secreto de proveedor' }]) };
  assert.equal(searchAdmin({ query: 'h100 pesado transmision', role: 'Administrador', products: [product] }).productsTotal, 1);
  assert.equal(matchesProductSearch(product, 'label', true), false);
  assert.equal(matchingAdminFichaRows(product.fichaTecnica, 'transmision').length, 1);
  assert.equal(matchingAdminFichaRows(product.fichaTecnica, 'proveedor').length, 0);
});
