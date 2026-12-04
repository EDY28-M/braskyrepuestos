import { PageHeader } from "../../../components/system/Primitives";
import {
  Action,
  Panel,
  DataTable,
  RowActions,
  Toggle,
  Pagination,
} from "../../../components/admin/Controls";
import { Plus, Download, Upload, Search, Package, Trash2 } from "lucide-react";
import CatalogOverview from "../../../features/CatalogOverview";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
import { matchesProductSearch } from "../../../features/adminSearch";
import { matchingFichaRows } from "../../../utils/fichaTecnica";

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

  const setCurrentPage = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", page.toString());
    if (latestSearch.current) next.set("search", latestSearch.current);
    else next.delete("search");
    setSearchParams(next);
  };

  const handleSetFilter = (filter) => {
    const next = new URLSearchParams(searchParams);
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
    const next = new URLSearchParams(searchParams);
    if (term) next.set("search", term);
    else next.delete("search");
    next.set("page", "1");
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

        // Share name/code normalization with the global search results.
        return matchesProductSearch(producto, searchTerm, true);
      }),
    [productos, filtroActivo, searchTerm],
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
    <div>
      <PageHeader
        title="Productos"
        description={
          can(PERMISSIONS.PRODUCTOS_CREATE)
            ? "Organiza tus repuestos y elige cuáles mostrar en el catálogo."
            : "Solo lectura: consulta y exporta los repuestos de tu catálogo."
        }
      >
        <Action
          variant="secondary"
          icon={Download}
          onClick={handleExport}
          disabled={!productos.length}
        >
          Exportar
        </Action>
        {can(PERMISSIONS.PRODUCTOS_CREATE) && (
          <>
            <Action
              variant="secondary"
              icon={Upload}
              onClick={() => setImportModalOpen(true)}
            >
              Importar
            </Action>
            <Action to="/admin/productos/crear" icon={Plus}>
              Nuevo producto
            </Action>
          </>
        )}
      </PageHeader>
      <Panel>
        <div className="list-card-head flex items-center justify-between gap-4 px-6 pt-6 pb-2">
          <div>
            <h2 className="text-base font-medium">Lista de productos</h2>
            <p className="text-muted-foreground mt-1 text-sm">Busca, filtra y administra los repuestos de tu catálogo.</p>
          </div>
        </div>
        <div className="filter-bar flex flex-wrap items-center gap-3 px-6 py-4" role="search" aria-label="Filtrar productos">
          <div className="catalog-tabs flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-muted p-1" aria-label="Estado de los productos">
            {[
              ["todos", "Todos", productos.length],
              [
                "publicar",
                "Publicar",
                productosPublicadosCount + productosNoPublicadosCount,
              ],
              [
                "borradores",
                "Borradores",
                productos.length -
                  productosPublicadosCount -
                  productosNoPublicadosCount,
              ],
            ].map(([value, label, count]) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={filtroActivo === value}
                onClick={() => handleSetFilter(value)}
                className="inline-flex h-8 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs focus-visible:outline-2 focus-visible:outline-ring"
              >
                {label}
                <span className="rounded-sm bg-foreground/5 px-1.5 text-xs tabular-nums" aria-hidden="true">{count}</span>
              </button>
            ))}
          </div>
          <label className="filter-search border-input focus-within:ring-ring/50 flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border px-2.5 shadow-xs focus-within:ring-3 sm:ml-auto sm:max-w-xs">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar productos"
              placeholder="Buscar por nombre, código, marca…"
              value={searchInput}
              onChange={handleSearchChange}
              className="placeholder:text-muted-foreground h-full w-full min-w-0 bg-transparent text-base outline-none md:text-sm"
            />
          </label>
          {searchInput && (
            <button
              type="button"
              className="filter-reset rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() =>
                handleSearchChange({ target: { value: "" } })
              }
            >
              Limpiar
            </button>
          )}
          <span className="filter-count text-muted-foreground text-sm tabular-nums">
            {filteredProducts.length.toLocaleString("es-PE")}{" "}
            {filteredProducts.length === 1 ? "registro" : "registros"}
          </span>
        </div>
        {filtroActivo === "publicar" && (
          <div className="catalog-filter-summary text-muted-foreground flex flex-wrap gap-4 border-t px-6 py-3 text-xs">
            <span>{productosPublicadosCount} publicados</span>
            <span>{productosNoPublicadosCount} sin publicar</span>
            <span>Solo productos con imagen</span>
          </div>
        )}
        <DataTable
          empty={!paginatedProducts.length}
          emptyMessage="No hay productos que coincidan con tu búsqueda."
          columns={[
            "Producto",
            "Marca",
            "Categoría",
            ...(filtroActivo === "publicar"
              ? [
                  { label: "Publicar", className: "text-center" },
                  { label: "Destacar", className: "text-center" },
                ]
              : []),
            ...(can(PERMISSIONS.PRODUCTOS_EDIT) ||
            can(PERMISSIONS.PRODUCTOS_DELETE)
              ? [{ label: "Acciones", className: "text-right" }]
              : []),
          ]}
          footer={
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              total={filteredProducts.length}
              pageSize={pageSize}
              setPageSize={(value) => {
                setPageSize(value);
                setCurrentPage(1);
              }}
              onPage={setCurrentPage}
            />
          }
        >
          {paginatedProducts.map((producto) => (
            <tr key={producto.id}>
              <td>
                <div className="catalog-product-cell">
                  <div className="catalog-product-heading">
                    <div className="catalog-product-image">
                      {producto.imagenPrincipal ||
                      producto.imagen2 ||
                      producto.imagen3 ||
                      producto.imagen4 ? (
                        <img
                          src={
                            producto.imagenPrincipal ||
                            producto.imagen2 ||
                            producto.imagen3 ||
                            producto.imagen4
                          }
                          alt=""
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <Package size={19} />
                      )}
                    </div>
                    <span className="cell-title">
                      {producto.producto || "Sin nombre"}
                    </span>
                  </div>
                  <div className="catalog-product-meta">
                    <span className="cell-subtext">
                      {producto.codigo || "Sin código"} ·{" "}
                      {producto.codigoComer || "Sin código comercial"}
                    </span>
                    {producto.descripcion && (
                      <p
                        className="cell-description"
                        title={producto.descripcion}
                      >
                        {producto.descripcion}
                      </p>
                    )}
                    {searchTerm &&
                      matchingFichaRows(producto.fichaTecnica, searchTerm).map(
                        (row, i) => (
                          <span key={i} className="cell-subtext">
                            {row.label}: {row.value}
                          </span>
                        ),
                      )}
                  </div>
                </div>
              </td>
              <td>{producto.marcaNombre || "Sin marca"}</td>
              <td>{producto.categoryName || "Sin categoría"}</td>
              {filtroActivo === "publicar" && (
                <>
                  <td className="text-center">
                    <Toggle
                      label={"Publicar " + producto.producto}
                      checked={!!producto.isActive}
                      disabled={
                        !can(PERMISSIONS.PRODUCTOS_EDIT) ||
                        togglingRows.has(producto.id)
                      }
                      onChange={(e) =>
                        handleToggleActive(e, producto.id, producto.isActive)
                      }
                    />
                  </td>
                  <td className="text-center">
                    <Toggle
                      label={"Destacar " + producto.producto}
                      checked={!!producto.isFeatured}
                      disabled={
                        !can(PERMISSIONS.PRODUCTOS_EDIT) ||
                        togglingFeaturedRows.has(producto.id)
                      }
                      onChange={(e) =>
                        handleToggleFeatured(
                          e,
                          producto.id,
                          producto.isFeatured,
                        )
                      }
                    />
                  </td>
                </>
              )}
              {(can(PERMISSIONS.PRODUCTOS_EDIT) ||
                can(PERMISSIONS.PRODUCTOS_DELETE)) && (
                <td>
                  <RowActions
                    editTo={
                      can(PERMISSIONS.PRODUCTOS_EDIT)
                        ? "/admin/productos/editar/" + producto.id
                        : undefined
                    }
                    editState={{ max: searchParams.toString() }}
                    onPrefetch={() => prefetchProduct(producto.id)}
                    onDelete={
                      can(PERMISSIONS.PRODUCTOS_DELETE)
                        ? () => handleDelete(producto.id, producto.producto)
                        : undefined
                    }
                  />
                </td>
              )}
            </tr>
          ))}
        </DataTable>
      </Panel>
      {can(PERMISSIONS.PRODUCTOS_DELETE) && (
        <div className="catalog-list-bottom mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-muted-foreground text-xs">Los cambios de publicación se guardan automáticamente.</span>
          <Action
            variant="danger-ghost"
            icon={Trash2}
            onClick={() => setConfirmDeleteAll(true)}
          >
            Eliminar todo
          </Action>
        </div>
      )}
      <RecentProductsPanel />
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
      />
    </div>
  );
};

export default Productos;
