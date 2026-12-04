// Match the catalogue's publication rule: active, with at least one image.
export function publicationState(product) {
  const hasImage = !!(product.imagenPrincipal || product.imagen2 || product.imagen3 || product.imagen4);
  return !hasImage ? "drafts" : product.isActive ? "published" : "unpublished";
}

export function summarizeCatalog(products) {
  const stats = { total: products.length, published: 0, unpublished: 0, drafts: 0, featured: 0 };
  const groups = new Map();
  for (const product of products) {
    const state = publicationState(product);
    stats[state]++;
    if (product.isFeatured) stats.featured++;
    const name = product.categoryName?.trim() || "Sin categoría";
    if (!groups.has(name)) groups.set(name, { name, total: 0, published: 0, unpublished: 0, drafts: 0 });
    const category = groups.get(name);
    category.total++;
    category[state]++;
  }
  const categories = [...groups.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "es"));
  // Preserve the entire inventory when the chart groups smaller categories.
  const chartCategories = categories.slice(0, 6);
  if (categories.length > 6) {
    chartCategories.push(categories.slice(6).reduce((other, category) => {
      for (const key of ["total", "published", "unpublished", "drafts"]) other[key] += category[key];
      return other;
    }, { name: "Otras categorías", total: 0, published: 0, unpublished: 0, drafts: 0 }));
  }
  return { stats, categories, chartCategories };
}
