import { normalizeSearch } from './adminSearch.js';

export const normalizeImportKey = normalizeSearch;
export const IMPORT_FIELDS = [
  { key: 'codigo', label: 'Código', required: true },
  { key: 'codigoComercial', label: 'Código comercial', required: true },
  { key: 'producto', label: 'Producto', required: true },
  { key: 'marca', label: 'Marca', required: true },
  { key: 'categoria', label: 'Categoría', required: true },
  ...[['descripcion', 'Descripción'], ['fichaTecnica', 'Ficha técnica'], ['imagenPrincipal', 'Imagen principal'],
    ['imagen2', 'Imagen 2'], ['imagen3', 'Imagen 3'], ['imagen4', 'Imagen 4'], ['activo', 'Activo'], ['destacado', 'Destacado']]
    .map(([key, label]) => ({ key, label, required: false })),
];

// Specific columns claim their headers before generic "código" and "nombre".
const keywords = [
  ['codigoComercial', ['codigo comercial', 'cod comercial', 'codigocomer', 'comercial', 'comer', 'commercial']],
  ['codigo', ['codigo', 'code', 'sku', 'id']],
  ['marca', ['marca', 'brand']], ['categoria', ['categoria', 'category', 'tipo', 'type']],
  ['producto', ['producto', 'product', 'nombre', 'name']], ['descripcion', ['descripcion', 'detalle']],
  ['fichaTecnica', ['ficha tecnica', 'fichatecnica', 'especificaciones', 'specs']],
  ['imagenPrincipal', ['imagen principal', 'imagenprincipal', 'imagen1', 'imagen 1', 'foto principal']],
  ['imagen2', ['imagen2', 'imagen 2']], ['imagen3', ['imagen3', 'imagen 3']], ['imagen4', ['imagen4', 'imagen 4']],
  ['activo', ['activo', 'active', 'estado']], ['destacado', ['destacado', 'featured']],
];

export function autoMapColumns(columns) {
  const mapping = {};
  const used = new Set();
  for (const [field, aliases] of keywords) {
    const available = columns.filter(column => !used.has(column));
    const column = available.find(column => aliases.includes(normalizeImportKey(column))) ||
      available.find(column => aliases.some(alias => normalizeImportKey(column).includes(alias) && (alias !== 'id' || normalizeImportKey(column) === 'id')));
    if (column) { mapping[field] = column; used.add(column); }
  }
  return mapping;
}

export function parseImportBoolean(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  const value = normalizeImportKey(raw);
  if (['si', 'true', '1', 'activo', 'destacado', 'yes', 'x'].includes(value)) return true;
  if (['no', 'false', '0', 'inactivo', 'normal'].includes(value)) return false;
  return null;
}

const voidLabels = new Set(['anulado', 'anular', 'n/a', 'na', 'sin categoria', 'sin marca', 'vacio', 'vacia', 'ninguno', 'ninguna', '-', '.', 'x', 'xx', 'xxx', 'eliminar', 'eliminado', 'no activo']);
export function isVoidImportRow(brand, category, product) {
  if (!brand || !category) return true;
  const values = [brand, category, product].map(normalizeImportKey);
  return values.some(value => voidLabels.has(value)) || values[2].startsWith('elim') || values[2].startsWith('xxxx') || values[2].includes('no activo');
}

export function sanitizeImportImage(raw) {
  const value = String(raw || '').trim();
  if (/^\/(?!\/)/.test(value)) return value;
  if (value.startsWith('data:image/')) return value.length <= 2000 ? value : '';
  try { return ['http:', 'https:'].includes(new URL(value).protocol) ? value : ''; }
  catch { return ''; }
}

export function catalogImportChanges(rows, products) {
  const codes = new Set(rows.filter(row => row.isValid).map(row => normalizeImportKey(row.codigo)));
  const stored = new Set(products.map(product => normalizeImportKey(product.codigo)));
  return {
    created: [...codes].filter(code => !stored.has(code)).length,
    updated: [...codes].filter(code => stored.has(code)).length,
    removed: products.filter(product => !codes.has(normalizeImportKey(product.codigo))).length,
  };
}
