import test from 'node:test';
import assert from 'node:assert/strict';
import { autoMapColumns, parseImportBoolean, isVoidImportRow, sanitizeImportImage, catalogImportChanges } from '../../src/features/productImport.js';

test('Excel auto-mapping keeps commercial code and brand name separate in reordered columns', () => {
  const mapping = autoMapColumns(['Código comercial', 'Nombre de marca', 'Categoría', 'Código', 'Nombre', 'Medida', 'Destacado', 'Ficha técnica']);
  assert.equal(mapping.codigoComercial, 'Código comercial');
  assert.equal(mapping.codigo, 'Código');
  assert.equal(mapping.marca, 'Nombre de marca');
  assert.equal(mapping.producto, 'Nombre');
  assert.equal(mapping.destacado, 'Destacado');
  assert.equal(mapping.fichaTecnica, 'Ficha técnica');
  assert.equal(autoMapColumns(['Medida']).codigo, undefined);
});

test('absent flags preserve existing publication, void rows are excluded and own image URLs round-trip', () => {
  assert.equal(parseImportBoolean('Sí'), true);
  assert.equal(parseImportBoolean('NORMAL'), false);
  assert.equal(parseImportBoolean(undefined), null);
  assert.equal(parseImportBoolean('consultar'), null);
  assert.equal(isVoidImportRow('Toyota', 'Motor', 'xxxx anulado'), true);
  assert.equal(isVoidImportRow('x', 'Motor', 'Pieza'), true);
  assert.equal(sanitizeImportImage('/api/site-settings/images/photo.webp'), '/api/site-settings/images/photo.webp');
  assert.equal(sanitizeImportImage('//external.test/pixel.png'), '');
  assert.equal(sanitizeImportImage('javascript:alert(1)'), '');
});

test('synchronization preview counts unique valid codes and all missing private records', () => {
  const changes = catalogImportChanges([
    { codigo: ' abc-1 ', isValid: true }, { codigo: 'ABC-1', isValid: true },
    { codigo: 'new-2', isValid: true }, { codigo: 'invalid', isValid: false },
  ], [{ codigo: 'ABC-1' }, { codigo: 'old' }, { codigo: 'invalid' }]);
  assert.deepEqual(changes, { created: 1, updated: 1, removed: 2 });
});
