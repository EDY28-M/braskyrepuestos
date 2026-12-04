import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "../../../components/system/Primitives";
import {
  Panel,
  Action,
  DataTable,
  RowActions,
  FilterBar,
} from "../../../components/admin/Controls";
import { StatusBadge } from "../../../components/system/Primitives";

import { useState, useCallback, useMemo } from "react";
import {
  ErrorAlert,
  ConfirmModal,
  PageLoader,
} from "../../../components/common";
import {
  useBrands,
  useDeleteBrand,
  useDeleteAllBrands,
} from "../../../hooks/useBrands";

const NombreMarcaList = () => {
  const {
    data: nombreMarcas = [],
    isLoading: loading,
    error: queryError,
  } = useBrands();
  const deleteMutation = useDeleteBrand();
  const deleteAllMutation = useDeleteAllBrands();

  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    id: null,
    nombre: "",
  });
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("todos");

  const clearError = useCallback(() => setError(null), []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("es-PE");
    return nombreMarcas.filter((record) => {
      if (status === "activas" && !record.isActive) return false;
      if (status === "inactivas" && record.isActive) return false;
      if (!term) return true;
      return `${record.nombre || ""}`
        .toLocaleLowerCase("es-PE")
        .includes(term);
    });
  }, [nombreMarcas, query, status]);

  const handleDelete = async (id, nombre) => {
    setConfirmDelete({ isOpen: true, id, nombre });
  };

  const confirmDeleteAction = async () => {
    deleteMutation.mutate(confirmDelete.id);
    setConfirmDelete({ isOpen: false, id: null, nombre: "" });
  };

  const displayError =
    error ||
    (queryError
      ? "Error al cargar las marcas. Comprueba tu conexión e inténtalo de nuevo."
      : null);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div>
      <PageHeader
        title="Marcas"
        description="Identifica y organiza las marcas con las que trabajas."
      >
        <Action to="/admin/nombre-marca/crear" icon={Plus}>
          Nueva marca
        </Action>
      </PageHeader>
      {displayError && (
        <ErrorAlert
          error={displayError}
          onClose={clearError}
          title="No se pudo cargar el listado"
        />
      )}
      <Panel
        icon="brands"
        tone="amber"
        title="Marcas registradas"
        description="Las marcas visibles en las fichas y los filtros del catálogo."
        action={
          nombreMarcas.length > 0 && (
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
          placeholder="Buscar marca…"
          filters={[
            {
              label: "Estado de la marca",
              value: status,
              onChange: setStatus,
              options: [
                { value: "todos", label: "Todos los estados" },
                { value: "activas", label: "Activas" },
                { value: "inactivas", label: "Inactivas" },
              ],
            },
          ]}
          count={filtered.length}
          onReset={() => {
            setQuery("");
            setStatus("todos");
          }}
        />
        <DataTable
          columns={[
            "Marca",
            "Estado",
            { label: "Acciones", className: "align-right" },
          ]}
          empty={filtered.length === 0}
          emptyMessage={
            query || status !== "todos"
              ? "No hay marcas que coincidan con los filtros."
              : "No hay marcas registradas"
          }
          footer={<span>{filtered.length} marcas registradas</span>}
        >
          {filtered.map((record) => (
            <tr key={record.id}>
              <td>
                <div className="media-cell">
                  <span className="letter-tile tone-amber" aria-hidden="true">
                    {record.nombre?.charAt(0).toUpperCase() || "M"}
                  </span>
                  <div>
                    <span className="cell-main">{record.nombre}</span>
                    <span className="cell-secondary">Marca #{record.id}</span>
                  </div>
                </div>
              </td>
              <td>
                <StatusBadge tone={record.isActive ? "success" : "neutral"}>
                  {record.isActive ? "Activa" : "Inactiva"}
                </StatusBadge>
              </td>
              <td>
                <RowActions
                  editTo={"/admin/nombre-marca/editar/" + record.id}
                  onDelete={() => handleDelete(record.id, record.nombre)}
                />
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>
      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() =>
          setConfirmDelete({ isOpen: false, id: null, nombre: "" })
        }
        onConfirm={confirmDeleteAction}
        title="Eliminar marca"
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
        title="Eliminar marcas"
        message="Se eliminarán todos los registros. Esta acción no se puede deshacer; revisa los productos asociados antes de continuar."
        confirmText="Sí, eliminar todo"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
};

export default NombreMarcaList;
