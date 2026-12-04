import { ArrowDown, ArrowUp, ArrowUpToLine, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { PageHeader } from "../../../components/system/Primitives";
import {
  Panel,
  Action,
  DataTable,
  RowActions,
  FilterBar,
} from "../../../components/admin/Controls";

import { useState, useCallback, useMemo, useRef } from "react";
import {
  ErrorAlert,
  ConfirmModal,
  PageLoader,
} from "../../../components/common";
import {
  useCategories,
  useDeleteCategory,
  useDeleteAllCategories,
  useReorderCategories,
  useUpdateCategory,
} from "../../../hooks/useCategories";
import { useNotification } from "../../../context/NotificationContext";
import { prepareSiteImage, siteSettingsService } from "../../../services/siteSettingsService";
import { resolveMediaUrl } from "../../../utils/mediaUrl";

function CategoryImageCell({ record, busy, uploading, onUpload, onRemove }) {
  const input = useRef(null);
  return <div className="flex items-center gap-2">
    {record.imageUrl
      ? <img className="h-12 w-12 rounded-md object-contain" src={resolveMediaUrl(record.imageUrl)} alt="" />
      : <span className="flex h-12 w-12 items-center justify-center rounded-md bg-muted text-muted-foreground" aria-hidden="true"><ImagePlus size={18} /></span>}
    <div className="flex flex-col items-start gap-1">
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" tabIndex={-1} aria-label={`Imagen de ${record.name}`} disabled={busy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) onUpload(record, file); }} />
      <Action variant="secondary" icon={ImagePlus} className="h-8 px-2 text-xs" disabled={busy} onClick={() => input.current?.click()}>{uploading ? "Subiendo…" : record.imageUrl ? "Cambiar" : "Subir imagen"}</Action>
      {record.imageUrl && <button type="button" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" disabled={busy} onClick={() => onRemove(record)}><X size={12} /> Quitar</button>}
    </div>
  </div>;
}

function OrderControls({ record, position, total, query, saving, onMove, compact = false }) {
  return <div className="flex items-center gap-1 whitespace-nowrap">
    <span className="text-muted-foreground mr-1 min-w-6 text-center text-xs tabular-nums">{position + 1}</span>
    <Action variant="ghost" icon={ArrowUp} className="h-8 w-8 p-0" aria-label={`Subir ${record.name}`} title={query ? "Borra la búsqueda para usar las flechas" : "Subir una posición"} disabled={Boolean(query) || position === 0 || saving} onClick={() => onMove(record.id, position - 1)} />
    <Action variant="ghost" icon={ArrowDown} className="h-8 w-8 p-0" aria-label={`Bajar ${record.name}`} title={query ? "Borra la búsqueda para usar las flechas" : "Bajar una posición"} disabled={Boolean(query) || position === total - 1 || saving} onClick={() => onMove(record.id, position + 1)} />
    <Action variant="secondary" icon={ArrowUpToLine} className="h-8 px-2 text-xs" aria-label={`Poner ${record.name} primero`} disabled={position === 0 || saving} onClick={() => onMove(record.id, 0)}>{compact ? "Primero" : "Poner primero"}</Action>
  </div>;
}

const CategoriasList = () => {
  const {
    data: categorias = [],
    isLoading: loading,
    error: queryError,
  } = useCategories();
  const deleteMutation = useDeleteCategory();
  const deleteAllMutation = useDeleteAllCategories();
  const reorderMutation = useReorderCategories();
  const updateMutation = useUpdateCategory();
  const notification = useNotification();

  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    id: null,
    nombre: "",
  });
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [uploadingId, setUploadingId] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("es-PE");
    if (!term) return categorias;
    return categorias.filter((record) =>
      `${record.name || ""} ${record.description || ""}`
        .toLocaleLowerCase("es-PE")
        .includes(term),
    );
  }, [categorias, query]);

  const handleDelete = async (id, nombre) => {
    setConfirmDelete({ isOpen: true, id, nombre });
  };

  const confirmDeleteAction = async () => {
    deleteMutation.mutate(confirmDelete.id);
    setConfirmDelete({ isOpen: false, id: null, nombre: "" });
  };

  const moveCategory = async (id, targetIndex) => {
    const ids = categorias.map((category) => category.id);
    const currentIndex = ids.indexOf(id);
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= ids.length || currentIndex === targetIndex) return;
    const record = categorias[currentIndex];
    const activateCategoryId = !record.isActive && targetIndex < 3 ? id : null;
    ids.splice(currentIndex, 1);
    ids.splice(targetIndex, 0, id);
    setError(null);
    try {
      await reorderMutation.mutateAsync({ categoryIds: ids, activateCategoryId });
      notification.success(activateCategoryId ? "Categoría publicada y orden actualizado." : "Orden de categorías actualizado.");
    } catch (err) {
      setError(err?.response?.data?.message || "No se pudo guardar el orden. Recarga la página e inténtalo de nuevo.");
    }
  };

  const saveCategoryImage = async (record, file) => {
    setUploadingId(record.id);
    setError(null);
    try {
      const imageUrl = file ? await siteSettingsService.upload(await prepareSiteImage(file)) : "";
      const categoryData = { Name: record.name, Description: record.description || null, ImageUrl: imageUrl };
      if (file && !record.isActive && categorias.findIndex(category => category.id === record.id) < 3) categoryData.IsActive = true;
      await updateMutation.mutateAsync({ id: record.id, categoryData });
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "No se pudo guardar la imagen. Inténtalo de nuevo.");
    } finally {
      setUploadingId(null);
    }
  };

  const publishCategory = async record => {
    setError(null);
    try {
      await updateMutation.mutateAsync({ id: record.id, categoryData: { Name: record.name, Description: record.description || null, IsActive: true } });
    } catch (err) {
      setError(err?.response?.data?.message || "No se pudo publicar la categoría. Inténtalo de nuevo.");
    }
  };

  const busy = reorderMutation.isPending || updateMutation.isPending || uploadingId !== null;

  const displayError =
    error ||
    (queryError
      ? "Error al cargar categorías. Comprueba tu conexión e inténtalo de nuevo."
      : null);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div>
      <PageHeader
        title="Categorías"
        description="Define cómo se agrupan los repuestos de tu catálogo."
      >
        <Action to="/admin/categorias/crear" icon={Plus}>
          Nueva categoría
        </Action>
      </PageHeader>
      {displayError && (
        <ErrorAlert
          error={displayError}
          onClose={clearError}
          title="No se pudo completar la acción"
        />
      )}
      <Panel
        icon="categories"
        tone="violet"
        title="Categorías registradas"
        description="Las tres primeras categorías publicadas aparecen en el inicio. Mover una oculta a esos puestos, o subirle una imagen allí, la publica automáticamente."
        action={
          categorias.length > 0 && (
            <Action
              variant="danger-ghost"
              icon={Trash2}
              onClick={() => setConfirmDeleteAll(true)}
            >
              Eliminar todo
            </Action>
          )
        }
      >
        <FilterBar
          query={query}
          onQuery={setQuery}
          placeholder="Buscar por nombre o descripción…"
          count={filtered.length}
          onReset={() => setQuery("")}
        />
        <DataTable
          columns={[
            "Categoría",
            "Imagen",
            { label: "Descripción", className: "hidden 2xl:table-cell" },
            { label: "Orden en inicio", className: "hidden md:table-cell" },
            { label: "Acciones", className: "hidden md:table-cell text-right" },
          ]}
          empty={filtered.length === 0}
          emptyMessage={
            query
              ? "No hay categorías que coincidan con tu búsqueda."
              : "No hay categorías registradas"
          }
          footer={<span>{filtered.length} categorías registradas</span>}
        >
          {filtered.map((record) => {
            const position = categorias.findIndex((category) => category.id === record.id);
            return (
            <tr key={record.id}>
              <td>
                <div className="media-cell">
                  <span className="letter-tile tone-violet" aria-hidden="true">
                    {record.name?.charAt(0).toUpperCase() || "C"}
                  </span>
                  <div>
                    <span className="cell-main">{record.name}</span>
                    <span className="cell-secondary">
                      Categoría #{record.id}
                    </span>
                    <span className={`mt-1 block text-xs ${record.isActive ? "text-muted-foreground" : "text-destructive"}`}>
                      {record.isActive ? "Publicada" : "Oculta en la web"}
                    </span>
                    {!record.isActive && <button type="button" className="mt-1 text-xs font-medium text-foreground underline underline-offset-2 disabled:opacity-50" disabled={busy} onClick={() => publishCategory(record)}>Publicar ahora</button>}
                    <div className="mt-2 md:hidden"><OrderControls record={record} position={position} total={categorias.length} query={query} saving={busy} onMove={moveCategory} compact /></div>
                    <div className="mt-1 md:hidden"><RowActions editTo={"/admin/categorias/editar/" + record.id} onDelete={() => handleDelete(record.id, record.name)} /></div>
                  </div>
                </div>
              </td>
              <td><CategoryImageCell record={record} busy={busy} uploading={uploadingId === record.id} onUpload={saveCategoryImage} onRemove={item => saveCategoryImage(item, null)} /></td>
              <td className="hidden 2xl:table-cell">{record.description || "Sin descripción"}</td>
              <td className="hidden md:table-cell"><OrderControls record={record} position={position} total={categorias.length} query={query} saving={busy} onMove={moveCategory} compact /></td>
              <td className="hidden md:table-cell">
                <RowActions
                  editTo={"/admin/categorias/editar/" + record.id}
                  onDelete={() => handleDelete(record.id, record.name)}
                />
              </td>
            </tr>
          )})}
        </DataTable>
      </Panel>
      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() =>
          setConfirmDelete({ isOpen: false, id: null, nombre: "" })
        }
        onConfirm={confirmDeleteAction}
        title="Eliminar categoría"
        message={
          "¿Deseas eliminar " +
          confirmDelete.nombre +
          "? Esta acción no se puede deshacer."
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
        title="Eliminar categorías"
        message="Se eliminarán todos los registros. Esta acción no se puede deshacer; revisa los productos asociados antes de continuar."
        confirmText="Sí, eliminar todo"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
};

export default CategoriasList;
