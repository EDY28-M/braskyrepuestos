import { EmptyState } from "../../../components/system/Primitives";
import { Action, Pagination } from "../../../components/admin/Controls";
import { RefreshCw, Package, ArrowUpRight, Search, Images } from "lucide-react";
import { useState, useEffect } from "react";
import { categoryService } from "../../../services/productService";
import { useAvailableProducts } from "../../../hooks/useProducts";
import { getAllValidImageUrls } from "../../../utils/imageUtils";
import { resolveMediaUrl } from "../../../utils/mediaUrl";
import ProductDetailModal from "../../../components/ProductDetailModal";
import AppLoader from "../../../components/system/AppLoader";
import "../../../styles/available-products.css";

function ProductPhoto({ product, onOpen }) {
  const photos = getAllValidImageUrls(product);
  const [failedImages, setFailedImages] = useState([]);
  const source = photos.find(url => !failedImages.includes(url));
  return (
    <button type="button" className="available-horizontal-photo" onClick={onOpen}
      aria-label={`Ver fotos y detalles de ${product.producto || "producto"}`} aria-haspopup="dialog">
      {source ? <img src={resolveMediaUrl(source)} alt={product.producto || "Producto"} loading="lazy"
        onError={() => setFailedImages(previous => [...previous, source])} /> : <Package size={26} aria-hidden="true" />}
      {photos.length > 1 && <span className="available-photo-count" aria-label={`${photos.length} fotos`}><Images size={11} aria-hidden="true" />{photos.length}</span>}
    </button>
  );
}

export default function ProductosDestacados() {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;
  const categoryId = categories.find(category => (category.name || category.nombre) === selectedCategory)?.id || null;
  const { data, isLoading, isFetching, isError, refetch } = useAvailableProducts({
    page: currentPage, pageSize, q: searchTerm, categoryId, onlyActive: false,
  });

  useEffect(() => {
    categoryService.getAllCategories().then(setCategories)
      .catch(error => console.error("Error al cargar categorías:", error));
  }, []);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setCurrentPage(1);
  };
  const products = data?.items || [];
  const total = data?.total || 0;
  if (isLoading && !data) return <AppLoader variant="content" />;

  return (
    <div className="available-horizontal">
      <header className="available-horizontal-heading">
        <div><h1>Productos disponibles</h1><p>Repuestos con imagen registrada. Abre un producto para ver su ficha completa.</p></div>
        <Action variant="secondary" icon={RefreshCw} disabled={isFetching} onClick={() => refetch()}>Actualizar</Action>
      </header>
      <div className="available-horizontal-toolbar">
        <label className="available-horizontal-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" aria-label="Buscar productos…" placeholder="Buscar producto, código o marca…" value={searchTerm}
            onChange={event => { setSearchTerm(event.target.value); setCurrentPage(1); }} />
        </label>
        <select aria-label="Filtrar por categoría" value={selectedCategory}
          onChange={event => { setSelectedCategory(event.target.value); setCurrentPage(1); }}>
          <option value="">Todas las categorías</option>
          {categories.map(category => <option key={category.id} value={category.nombre || category.name || ""}>{category.nombre || category.name || "Sin nombre"}</option>)}
        </select>
        {(searchTerm || selectedCategory) && <button type="button" className="available-horizontal-clear" onClick={resetFilters}>Limpiar</button>}
        <span className="available-horizontal-count" role="status" aria-live="polite">{total} {total === 1 ? "resultado" : "resultados"}</span>
      </div>
      {isError ? <div role="alert" className="available-horizontal-error"><p>No se pudieron cargar los productos. Inténtalo de nuevo.</p><Action variant="secondary" onClick={() => refetch()}>Reintentar</Action></div> : (
        <div className="available-horizontal-list" aria-busy={isFetching}>
          {!products.length ? <EmptyState title="No se encontraron productos con imágenes" description="Prueba con otra búsqueda o categoría." /> : products.map(product => (
            <article key={product.id} className="available-horizontal-product">
              <ProductPhoto product={product} onOpen={() => setSelectedProduct(product)} />
              <div className="available-horizontal-copy">
                <h2><button type="button" onClick={() => setSelectedProduct(product)} aria-haspopup="dialog">{product.producto || "Sin nombre"}</button></h2>
                <p className="available-horizontal-classification">{product.marcaNombre || "Sin marca"} · {product.categoryName || "Sin categoría"}</p>
                <dl className="available-horizontal-codes">
                  <div><dt className="sr-only">Código interno</dt><dd>{product.codigo || "Sin código"}</dd></div>
                  <div><dt className="sr-only">Código comercial</dt><dd>{product.codigoComer || "Sin código comercial"}</dd></div>
                </dl>
                <button type="button" className="available-horizontal-open" onClick={() => setSelectedProduct(product)} aria-haspopup="dialog">Ver detalles <ArrowUpRight size={13} aria-hidden="true" /></button>
              </div>
            </article>
          ))}
        </div>
      )}
      {!isError && <div className="available-horizontal-pagination"><Pagination currentPage={currentPage} totalPages={data?.totalPages || 1} total={total} pageSize={pageSize} onPage={setCurrentPage} /></div>}
      {selectedProduct && <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </div>
  );
}
