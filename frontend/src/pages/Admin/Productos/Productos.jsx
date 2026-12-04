import {
  Action,
  DataTable,
  RowActions,
  Toggle,
  Pagination,
} from "../../../components/admin/Controls";
import { Plus, Download, Upload, Search, Package, Trash2, ChevronDown } from "lucide-react";
import { Fragment, useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import * as XLSX from "xlsx";
import {
  categoryService,
  nombreMarcaService,
} from "../../../services/productService";
import {
  ErrorAlert,
  ConfirmModal,
  ImportProductsModal,
} from "../../../components/common";
import { usePermissions } from "../../../hooks/usePermissions";
import { PERMISSIONS } from "../../../utils/permissions";
import {
  useProducts,
  useToggleProductActive,
  useToggleProductFeatured,
  useDeleteProduct,
  useDeleteAllProducts,
  usePrefetchProduct,
  productKeys,
} from "../../../hooks/useProducts";
import { categoryKeys } from "../../../hooks/useCategories";
import { brandKeys } from "../../../hooks/useBrands";
import RecentProductsPanel from "../../../components/products/RecentProductsPanel";
import PageLoader from "../../../components/common/PageLoader";
import { matchesProductSearch, matchingAdminFichaRows } from "../../../features/adminSearch";
import { parseFichaTecnica } from "../../../utils/fichaTecnica";

import { publicationState } from "../../../features/catalogSummary";
import { resolveMediaUrl } from "../../../utils/mediaUrl";
import "../../../styles/products-inventory.css";

const publicationLabels = { published: "Publicado", unpublished: "Sin publicar", drafts: "Sin imagen" };

function InventoryImage({ product }) {
  const source = resolveMediaUrl(product.imagenPrincipal || product.imagen2 || product.imagen3 || product.imagen4);
  const [failedSource, setFailedSource] = useState(null);
  return <span className="inventory-photo">{source && failedSource !== source ? <img src={source} alt="" loading="lazy" onError={() => setFailedSource(source)} /> : <Package size={20} aria-hidden="true" />}</span>;
}

const Productos = () => {
  const { can } = usePermissions();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  // React Query hooks
  const {
    data: productos = [],
    isLoading: loading,
    error: queryError,
    refetch,
  } = useProducts();
  const toggleActiveMutation = useToggleProductActive();
  const toggleFeaturedMutation = useToggleProductFeatured();
  const deleteMutation = useDeleteProduct();
  const deleteAllMutation = useDeleteAllProducts();
  const prefetchProduct = usePrefetchProduct();
  const error =
    queryError?.message ||
    (queryError
      ? "Error al cargar productos. Comprueba tu conexión e inténtalo de nuevo."
      : null);

  // const [filtroActivo, setFiltroActivo] = useState('todos'); // Moved to URL params
  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    id: null,
    descripcion: "",
  });
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [marcas, setMarcas] = useState([]);

  // Track qué filas están en proceso de toggle
  const [togglingRows, setTogglingRows] = useState(new Set());
  const [togglingFeaturedRows, setTogglingFeaturedRows] = useState(new Set());

  // Paginación y Estado desde URL
  const pageParam = parseInt(searchParams.get("page"), 10);
  const currentPage = !isNaN(pageParam) && pageParam > 0 ? pageParam : 1;
  const filtroActivo = searchParams.get("filter") || "todos";
  const searchTerm = searchParams.get("search") || "";
  const categoryFilter = searchParams.get("category") || "";
  const [expandedProduct, setExpandedProduct] = useState(null);
  const categoryOptions = useMemo(() => [...new Set([
    ...categories.map(category => category.name || category.nombre),
    ...productos.map(product => product.categoryName),
  ].filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")), [categories, productos]);
  const columnCount = 4 + (filtroActivo === "publicar" ? 2 : 0) + (can(PERMISSIONS.PRODUCTOS_EDIT) || can(PERMISSIONS.PRODUCTOS_DELETE) ? 1 : 0);
  const [searchInput, setSearchInput] = useState(searchTerm);
  const latestSearch = useRef(searchTerm);
  const pendingSearch = useRef(null);

  // Keep typing responsive while the router commits a search navigation.
  // Older navigations must not restore text that the user has just cleared.
  useEffect(() => {
    if (pendingSearch.current !== null && pendingSearch.current !== searchTerm)
      return;
    pendingSearch.current = null;
    latestSearch.current = searchTerm;
    // Sincroniza el input cuando la URL cambia por atrás/adelante del navegador.
    setSearchInput(searchTerm);
  }, [searchTerm]);

  const [pageSize, setPageSize] = useState(7);

  // Read history at event time: rapid filter/page-size changes must not restore a stale query.
  const setCurrentPage = (page) => {
    const next = new URLSearchParams(window.location.search);
    next.set("page", page.toString());
    if (latestSearch.current) next.set("search", latestSearch.current);
    else next.delete("search");
    setSearchParams(next);
  };

  const handleSetFilter = (filter) => {
    const next = new URLSearchParams(window.location.search);
    next.set("filter", filter);
    next.set("page", "1");
    if (latestSearch.current) next.set("search", latestSearch.current);
    else next.delete("search");
    setSearchParams(next);
  };

  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchInput(term);
    latestSearch.current = term;
    pendingSearch.current = term;
    const next = new URLSearchParams(window.location.search);
    if (term) next.set("search", term);
    else next.delete("search");
    next.set("page", "1");
    setSearchParams(next);
  };

  const handleCategoryChange = event => {
    const next = new URLSearchParams(window.location.search);
    if (event.target.value) next.set("category", event.target.value);
    else next.delete("category");
    next.set("page", "1");
    setSearchParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams(window.location.search);
    next.delete("category");
    next.delete("search");
    next.set("page", "1");
    latestSearch.current = "";
    pendingSearch.current = "";
    setSearchInput("");
    setSearchParams(next);
  };

  // Estado para búsqueda
  // Estado para búsqueda (Moved to URL)

  const filteredProducts = useMemo(
    () =>
      productos.filter((producto) => {
        // Helper: Verificar si tiene imágenes
        const hasImages =
          producto.imagenPrincipal ||
          producto.imagen2 ||
          producto.imagen3 ||
          producto.imagen4;

        // Filtro por estado
        if (filtroActivo === "publicar") {
          // PUBLICAR: Solo productos con imágenes (listos para publicar)
          if (!hasImages) return false;
        } else if (filtroActivo === "borradores") {
          // BORRADORES: Solo productos SIN imágenes
          if (hasImages) return false;
        }
        // 'todos' no filtra nada

        if (categoryFilter && producto.categoryName !== categoryFilter) return false;

        // Share name/code normalization with the global search results.
        return matchesProductSearch(producto, searchTerm, true);
      }),
    [productos, filtroActivo, searchTerm, categoryFilter],
  );

  // Contadores solo de productos CON imagen (visible en tab Publicar)
  const { productosPublicadosCount, productosNoPublicadosCount } =
    useMemo(() => {
      const conImagen = productos.filter(
        (p) => p.imagenPrincipal || p.imagen2 || p.imagen3 || p.imagen4,
      );
      const publicados = conImagen.filter((p) => p.isActive).length;
      const noPublicados = conImagen.filter((p) => !p.isActive).length;
      return {
        productosPublicadosCount: publicados,
        productosNoPublicadosCount: noPublicados,
      };
    }, [productos]);

  // Productos paginados
  const totalPages = Math.ceil(filteredProducts.length / pageSize);

  // Asegurar que currentPage sea válido si los filtros cambiaron el total
  useEffect(() => {
    // Si la página actual es mayor al total de páginas (y hay páginas), ir a la última
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
    // OPTIONAL: Si no hay resultados (totalPages=0) y estamos en página > 1, volver a 1
    // Esto evita mostrar "Página 5 de 1" vacío
    if (totalPages === 0 && currentPage > 1) {
      setCurrentPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalPages, currentPage]);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  // Reset página auto-handled by bounds check and setters

  // Función para limpiar error - solo por acción del usuario
  const clearError = useCallback(() => {
    queryClient.resetQueries({ queryKey: productKeys.all });
  }, [queryClient]);

  const loadCategoriesAndMarcas = async () => {
    try {
      const [categoriesData, marcasData] = await Promise.all([
        categoryService.getAllCategories(),
        nombreMarcaService.getAllNombreMarcas(),
      ]);
      setCategories(categoriesData);
      setMarcas(marcasData);
    } catch (err) {
      console.error("Error al cargar categorías/marcas:", err);
    }
  };

  useEffect(() => {
    // Carga única de catálogos auxiliares para los filtros y el formulario.
    loadCategoriesAndMarcas();
  }, []);

  const handleExport = () => {
    const rows = productos.map((p) => ({
      Código: p.codigo || "",
      "Código Comercial": p.codigoComer || "",
      Producto: p.producto || "",
      Descripción: p.descripcion || "",
      Marca: p.marcaNombre || "",
      Categoría: p.categoryName || "",
      "Ficha Técnica": p.fichaTecnica || "",
      "Imagen Principal": p.imagenPrincipal || "",
      "Imagen 2": p.imagen2 || "",
      "Imagen 3": p.imagen3 || "",
      "Imagen 4": p.imagen4 || "",
      Activo: p.isActive ? "Sí" : "No",
      Destacado: p.isFeatured ? "Sí" : "No",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Productos");
    const fecha = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `productos_${fecha}.xlsx`);
  };

  const handleImportSuccess = () => {
    queryClient.invalidateQueries({ queryKey: productKeys.all });
    queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    queryClient.invalidateQueries({ queryKey: brandKeys.all });
    loadCategoriesAndMarcas();
  };

  const handleDelete = async (id, descripcion) => {
    setConfirmDelete({ isOpen: true, id, descripcion });
  };

  const confirmDeleteAction = async () => {
    deleteMutation.mutate(confirmDelete.id);
    setConfirmDelete({ isOpen: false, id: null, descripcion: "" });
  };

  // Toggle con optimistic update
  const handleToggleActive = useCallback(
    (e, id, currentStatus) => {
      e.stopPropagation();

      const product = productos.find((p) => p.id === id);
      if (!product) return;

      setTogglingRows((prev) => new Set(prev).add(id));

      toggleActiveMutation.mutate(
        { productId: id, product, newActiveState: !currentStatus },
        {
          onSettled: () => {
            setTogglingRows((prev) => {
              const next = new Set(prev);
              next.delete(id);
              return next;
            });
          },
        },
      );
    },
    [productos, toggleActiveMutation],
  );

  const handleToggleFeatured = useCallback(
    (e, id, currentStatus) => {
      e.stopPropagation();

      const product = productos.find((p) => p.id === id);
      if (!product) return;

      setTogglingFeaturedRows((prev) => new Set(prev).add(id));

      toggleFeaturedMutation.mutate(
        { productId: id, product, newFeaturedState: !currentStatus },
        {
          onSettled: () => {
            setTogglingFeaturedRows((prev) => {
              const next = new Set(prev);
              next.delete(id);
              return next;
            });
          },
        },
      );
    },
    [productos, toggleFeaturedMutation],
  );

  if (loading) {
    return <PageLoader />;
  }

  if (error) {
    return (
      <div className="p-8">
        <ErrorAlert error={error} onClose={clearError} title="Error de Carga" />

        <Action onClick={() => refetch()} className="mt-4">
          Reintentar
        </Action>
      </div>
    );
  }

  return (
    <div className="products-inventory" data-publishing={filtroActivo === "publicar"}>
      <header className="inventory-heading">
        <div>
          <h1>Productos</h1>
          <p>{productos.length.toLocaleString("es-PE")} repuestos en tu catálogo{!can(PERMISSIONS.PRODUCTOS_CREATE) && <span className="inventory-readonly"> · Solo lectura</span>}</p>
        </div>
        <div className="inventory-heading-actions">
          <Action variant="ghost" icon={Download} onClick={handleExport} disabled={!productos.length}>Exportar</Action>
          {can(PERMISSIONS.PRODUCTOS_CREATE) && <Action to="/admin/productos/crear" icon={Plus}>Nuevo producto</Action>}
        </div>
      </header>

      <div className="inventory-tabs" aria-label="Estado de los productos">
        {[
          ["todos", "Todos", productos.length],
          ["publicar", "Publicar", productosPublicadosCount + productosNoPublicadosCount],
          ["borradores", "Borradores", productos.length - productosPublicadosCount - productosNoPublicadosCount],
        ].map(([value, label, count]) => (
          <button key={value} type="button" aria-label={label} aria-pressed={filtroActivo === value} onClick={() => handleSetFilter(value)}>
            {label}<span aria-hidden="true">{count.toLocaleString("es-PE")}</span>
          </button>
        ))}
      </div>

      <div className="inventory-toolbar" role="search" aria-label="Filtrar productos">
        <label className="inventory-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" aria-label="Buscar productos" placeholder="Buscar nombre, código o marca…" value={searchInput} onChange={handleSearchChange} />
        </label>
        <select aria-label="Filtrar productos por categoría" value={categoryFilter} onChange={handleCategoryChange} className="inventory-category">
          <option value="">Todas las categorías</option>
          {categoryOptions.map(name => <option key={name} value={name}>{name}</option>)}
        </select>
        {can(PERMISSIONS.PRODUCTOS_CREATE) && <Action variant="ghost" icon={Upload} onClick={() => setImportModalOpen(true)}>Importar</Action>}
        {(searchInput || categoryFilter) && <button type="button" className="inventory-clear" onClick={clearFilters}>Limpiar filtros</button>}
      </div>
      {filtroActivo === "publicar" && <p className="inventory-publication-note"><span>{productosPublicadosCount} publicados</span><span>{productosNoPublicadosCount} sin publicar</span><span>Productos con imagen · los cambios se guardan automáticamente</span></p>}

      <DataTable
        empty={!paginatedProducts.length}
        emptyMessage="No hay productos que coincidan con tu búsqueda."
        columns={[
          { label: <><span aria-hidden="true">#</span><span className="sr-only">Número</span></>, className: "inventory-number-col" },
          { label: "Repuesto y referencias", className: "inventory-product-col" },
          { label: "Marca / categoría", className: "inventory-class-col" },
          { label: "Estado", className: "inventory-state-col" },
          ...(filtroActivo === "publicar" ? [{ label: "Publicar", className: "text-center" }, { label: "Destacar", className: "text-center" }] : []),
          ...(can(PERMISSIONS.PRODUCTOS_EDIT) || can(PERMISSIONS.PRODUCTOS_DELETE) ? [{ label: "Acciones", className: "text-right inventory-actions-col" }] : []),
        ]}
        footer={<Pagination currentPage={currentPage} totalPages={totalPages} total={filteredProducts.length} pageSize={pageSize} setPageSize={value => { setPageSize(value); setCurrentPage(1); }} onPage={setCurrentPage} />}
      >
        {paginatedProducts.map((producto, index) => {
          const state = publicationState(producto);
          const stateLabel = publicationLabels[state];
          const expanded = expandedProduct === producto.id;
          const ficha = expanded ? parseFichaTecnica(producto.fichaTecnica) : [];
          return <Fragment key={producto.id}>
            <tr className="inventory-product-row">
              <td className="inventory-number-col">{(currentPage - 1) * pageSize + index + 1}</td>
              <td>
                <div className="inventory-product">
                  <InventoryImage product={producto} />
                  <div className="inventory-product-copy">
                    <button type="button" className="inventory-product-name" aria-expanded={expanded} aria-controls={expanded ? `inventory-details-${producto.id}` : undefined} onClick={() => setExpandedProduct(expanded ? null : producto.id)}>
                      {producto.producto || "Sin nombre"}<ChevronDown size={12} aria-hidden="true" />
                    </button>
                    <span className="inventory-codes">{producto.codigo || "Sin código"}<span aria-hidden="true"> · </span>{producto.codigoComer || "Sin código comercial"}</span>
                    <span className="inventory-mobile-class">{producto.marcaNombre || "Sin marca"} · {producto.categoryName || "Sin categoría"}</span>
                    <span className={`inventory-status inventory-mobile-status ${state}`}>{stateLabel}</span>
                    {searchTerm && matchingAdminFichaRows(producto.fichaTecnica, searchTerm).map((row, i) => <span key={i} className="inventory-match">{row.label}: {row.value}</span>)}
                  </div>
                </div>
              </td>
              <td className="inventory-class-col"><span className="inventory-brand">{producto.marcaNombre || "Sin marca"}</span><span className="inventory-category-name">{producto.categoryName || "Sin categoría"}</span></td>
              <td className="inventory-state-col"><span className={`inventory-status ${state}`}>{stateLabel}</span></td>
              {filtroActivo === "publicar" && <>
                <td className="text-center"><Toggle label={"Publicar " + producto.producto} checked={!!producto.isActive} disabled={!can(PERMISSIONS.PRODUCTOS_EDIT) || togglingRows.has(producto.id)} onChange={e => handleToggleActive(e, producto.id, producto.isActive)} /></td>
                <td className="text-center"><Toggle label={"Destacar " + producto.producto} checked={!!producto.isFeatured} disabled={!can(PERMISSIONS.PRODUCTOS_EDIT) || togglingFeaturedRows.has(producto.id)} onChange={e => handleToggleFeatured(e, producto.id, producto.isFeatured)} /></td>
              </>}
              {(can(PERMISSIONS.PRODUCTOS_EDIT) || can(PERMISSIONS.PRODUCTOS_DELETE)) && <td className="inventory-actions-col"><RowActions editTo={can(PERMISSIONS.PRODUCTOS_EDIT) ? "/admin/productos/editar/" + producto.id : undefined} editState={{ max: searchParams.toString() }} onPrefetch={() => prefetchProduct(producto.id)} onDelete={can(PERMISSIONS.PRODUCTOS_DELETE) ? () => handleDelete(producto.id, producto.producto) : undefined} /></td>}
            </tr>
            {expanded && <tr className="inventory-detail-row"><td colSpan={columnCount}>
              <div id={`inventory-details-${producto.id}`} className="inventory-details">
                <div><h2>Descripción</h2><p>{producto.descripcion || "Este producto todavía no tiene descripción."}</p></div>
                {ficha.length > 0 && <div><h2>Ficha técnica</h2><dl>{ficha.map((row, i) => <div key={i}><dt>{row.label}</dt><dd>{row.value || "—"}</dd></div>)}</dl></div>}
              </div>
            </td></tr>}
          </Fragment>;
        })}
      </DataTable>

      {can(PERMISSIONS.PRODUCTOS_DELETE) && <div className="inventory-maintenance"><span>Abre el nombre de un repuesto para consultar su descripción y ficha.</span><Action variant="ghost" icon={Trash2} className="inventory-delete-all" onClick={() => setConfirmDeleteAll(true)}>Eliminar todo</Action></div>}
      <div className="inventory-recent"><RecentProductsPanel /></div>
      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() =>
          setConfirmDelete({ isOpen: false, id: null, descripcion: "" })
        }
        onConfirm={confirmDeleteAction}
        title="Confirmar eliminación"
        message={
          "¿Eliminar el producto “" +
          confirmDelete.descripcion +
          "”? Esta acción no se puede deshacer."
        }
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
      />
      <ConfirmModal
        isOpen={confirmDeleteAll}
        onClose={() => setConfirmDeleteAll(false)}
        onConfirm={() => {
          deleteAllMutation.mutate();
          setConfirmDeleteAll(false);
        }}
        title="Eliminar todos los productos"
        message="Se eliminará todo el inventario. Esta acción no se puede deshacer."
        confirmText="SÍ, Eliminar todo"
        cancelText="Cancelar"
        variant="danger"
      />
      <ImportProductsModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImportSuccess={handleImportSuccess}
        categories={categories}
        marcas={marcas}
        products={productos}
      />
    </div>
  );
};

export default Productos;
