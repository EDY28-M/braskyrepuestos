import { PERMISSIONS, ROLES, hasPermission } from '../utils/permissions.js';
import { parseFichaTecnica } from '../utils/fichaTecnica.js';

export function normalizeSearch(value) {
  return String(value ?? '').replace(/\\u([0-9a-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function initials(value) {
  return String(value || 'Usuario').split(/[\s._-]+/).filter(Boolean).slice(0, 2).map(word => word[0]).join('').toUpperCase();
}

export function adminModules(role) {
  const prefix = role === ROLES.VENDEDOR ? '/vendedor' : '/admin';
  return [
    { name: 'Vista general', href: '/admin/resumen', admin: true, keywords: 'dashboard resumen estadisticas catalogo' },
    { name: 'Productos', href: `${prefix}/productos`, permission: PERMISSIONS.PRODUCTOS_VIEW, keywords: 'listado inventario repuestos catalogo' },
    { name: 'Productos disponibles', href: `${prefix}/productos/destacados`, permission: PERMISSIONS.PRODUCTOS_VIEW, keywords: 'destacados imagenes catalogo' },
    { name: 'Nuevo producto', href: '/admin/productos/crear', permission: PERMISSIONS.PRODUCTOS_CREATE, keywords: 'crear agregar registrar repuesto' },
    { name: 'Categorías', href: '/admin/categorias', permission: PERMISSIONS.CATEGORIAS_VIEW, keywords: 'familias lineas categorias' },
    { name: 'Nueva categoría', href: '/admin/categorias/crear', permission: PERMISSIONS.CATEGORIAS_CREATE, keywords: 'crear agregar categoria' },
    { name: 'Marcas', href: '/admin/nombre-marca', permission: PERMISSIONS.MARCAS_VIEW, keywords: 'fabricantes nombre marca' },
    { name: 'Nueva marca', href: '/admin/nombre-marca/crear', permission: PERMISSIONS.MARCAS_CREATE, keywords: 'crear agregar fabricante' },
    { name: 'Usuarios', href: '/admin/usuarios', permission: PERMISSIONS.USUARIOS_VIEW, keywords: 'cuentas administradores vendedores' },
    { name: 'Nuevo usuario', href: '/admin/usuarios/crear', permission: PERMISSIONS.USUARIOS_CREATE, keywords: 'crear agregar cuenta' },
    { name: 'Personalización de página', href: '/admin/personalizacion', admin: true, keywords: 'configuracion logo imagenes ajustes personalizacion banners empresa envios' },
  ].filter(item => item.admin ? role === ROLES.ADMINISTRADOR : hasPermission(role, item.permission));
}

const compactCode = value => normalizeSearch(value).replace(/[^a-z0-9]/g, '');

export function matchesProductSearch(product, query, includeDetails = false) {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const fields = [product.producto, product.codigo, product.codigoComer, product.marcaNombre, product.categoryName, product.categoria, typeof product.category === 'string' ? product.category : product.category?.nombre];
  if (includeDetails) fields.push(product.descripcion, ...parseFichaTecnica(product.fichaTecnica).map(row => `${row.label} ${row.value}`));
  const text = normalizeSearch(fields.join(' '));
  const codes = [product.codigo, product.codigoComer].filter(Boolean).map(compactCode);
  return terms.every(term => text.includes(term) || (compactCode(term) && codes.some(code => code.includes(compactCode(term)))));
}

export function matchingAdminFichaRows(raw, query, limit = 3) {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return parseFichaTecnica(raw).filter(row => !/comercial|cod comer|codigo comer/.test(normalizeSearch(row.label)) &&
    terms.some(term => normalizeSearch(`${row.label} ${row.value}`).includes(term))).slice(0, limit);
}

export function searchAdmin({ query, role, products = [] }) {
  const normalized = normalizeSearch(query);
  if (!normalized) return { items: [], total: 0, productsTotal: 0 };
  const terms = normalized.split(/\s+/);
  const modules = adminModules(role).filter(item => {
    const text = normalizeSearch(`${item.name} ${item.keywords}`);
    return terms.every(term => text.includes(term));
  }).map(item => ({ id: item.href, name: item.name, href: item.href, note: 'Ir al módulo', kind: 'module' }));
  const matches = hasPermission(role, PERMISSIONS.PRODUCTOS_VIEW) ? products.filter(product => matchesProductSearch(product, normalized, true)).sort((a, b) => {
    const exact = product => [product.codigo, product.codigoComer].some(code => code && compactCode(code) === compactCode(normalized));
    return Number(exact(b)) - Number(exact(a));
  }) : [];
  const prefix = role === ROLES.VENDEDOR ? '/vendedor' : '/admin';
  const items = [...modules, ...matches.slice(0, 12).map(product => ({
    id: `product-${product.id}`,
    name: product.producto || 'Sin nombre',
    note: `Ver producto · ${product.codigo || product.codigoComer || 'Sin código'}`,
    href: `${prefix}/productos?${new URLSearchParams({ search: product.codigo || product.codigoComer || product.producto || '', page: '1' })}`,
    kind: 'product',
  }))];
  return { items, total: modules.length + matches.length, productsTotal: matches.length };
}
