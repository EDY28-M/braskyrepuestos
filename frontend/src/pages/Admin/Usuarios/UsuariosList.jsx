import { Plus } from "lucide-react";
import { PageHeader, StatCard } from "../../../components/system/Primitives";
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
import { useUsers, useDeleteUser } from "../../../hooks/useUsers";
import { initials } from "../../../features/adminSearch";

const UsuariosList = () => {
  const {
    data: usuarios = [],
    isLoading: loading,
    error: queryError,
  } = useUsers();
  const deleteMutation = useDeleteUser();

  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    id: null,
    username: "",
  });
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("todos");

  const clearError = useCallback(() => setError(null), []);

  const roles = useMemo(
    () => [...new Set(usuarios.map((record) => record.role).filter(Boolean))],
    [usuarios],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("es-PE");
    return usuarios.filter((record) => {
      if (role !== "todos" && record.role !== role) return false;
      if (!term) return true;
      return `${record.username || ""} ${record.email || ""}`
        .toLocaleLowerCase("es-PE")
        .includes(term);
    });
  }, [usuarios, query, role]);

  const administradores = usuarios.filter(
    (record) => record.role === "Administrador",
  ).length;

  const handleDelete = async (id, username) => {
    setConfirmDelete({ isOpen: true, id, username });
  };

  const confirmDeleteAction = async () => {
    deleteMutation.mutate(confirmDelete.id);
    setConfirmDelete({ isOpen: false, id: null, username: "" });
  };

  const displayError =
    error ||
    (queryError
      ? "Error al cargar usuarios. Comprueba tu conexión e inténtalo de nuevo."
      : null);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div>
      <PageHeader
        title="Usuarios"
        description="Administra los accesos y permisos de tu equipo."
      >
        <Action to="/admin/usuarios/crear" icon={Plus}>
          Nuevo usuario
        </Action>
      </PageHeader>
      {displayError && (
        <ErrorAlert
          error={displayError}
          onClose={clearError}
          title="No se pudo cargar el listado"
        />
      )}
      <div className="stat-grid stat-grid--three mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <StatCard
          label="Usuarios del equipo"
          value={usuarios.length.toLocaleString("es-PE")}
          detail="Con acceso al panel"
          icon="team"
          tone="green"
        />
        <StatCard
          label="Administradores"
          value={administradores.toLocaleString("es-PE")}
          detail="Gestión completa del catálogo"
          icon="security"
          tone="violet"
        />
        <StatCard
          label="Otros roles"
          value={(usuarios.length - administradores).toLocaleString("es-PE")}
          detail="Acceso de consulta y ventas"
          icon="sellers"
          tone="teal"
        />
      </div>
      <Panel
        icon="users"
        tone="green"
        title="Integrantes del equipo"
        description="Cada usuario accede con el rol que le asignes."
      >
        <FilterBar
          query={query}
          onQuery={setQuery}
          placeholder="Buscar por usuario o correo…"
          filters={[
            {
              label: "Rol del usuario",
              value: role,
              onChange: setRole,
              options: [
                { value: "todos", label: "Todos los roles" },
                ...roles.map((item) => ({ value: item, label: item })),
              ],
            },
          ]}
          count={filtered.length}
          onReset={() => {
            setQuery("");
            setRole("todos");
          }}
        />
        <DataTable
          columns={[
            "Usuario",
            "Correo electrónico",
            "Rol",
            { label: "Acciones", className: "align-right" },
          ]}
          empty={filtered.length === 0}
          emptyMessage={
            query || role !== "todos"
              ? "No hay usuarios que coincidan con los filtros."
              : "No hay usuarios registrados"
          }
          footer={<span>{filtered.length} usuarios registrados</span>}
        >
          {filtered.map((record) => (
            <tr key={record.id}>
              <td>
                <div className="media-cell">
                  <span className="avatar avatar--table" aria-hidden="true">
                    {initials(record.username)}
                  </span>
                  <div>
                    <span className="cell-main">{record.username}</span>
                    <span className="cell-secondary">
                      Usuario #{record.id}
                    </span>
                  </div>
                </div>
              </td>
              <td>{record.email || "Sin correo"}</td>
              <td>
                <StatusBadge
                  tone={record.role === "Administrador" ? "blue" : "neutral"}
                >
                  {record.role || "Sin rol"}
                </StatusBadge>
              </td>
              <td>
                <RowActions
                  editTo={"/admin/usuarios/editar/" + record.id}
                  onDelete={() => handleDelete(record.id, record.username)}
                />
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>
      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() =>
          setConfirmDelete({ isOpen: false, id: null, username: "" })
        }
        onConfirm={confirmDeleteAction}
        title="Eliminar usuario"
        message={
          "¿Deseas eliminar " +
          confirmDelete.username +
          "? Esta acción no se puede deshacer."
        }
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
};

export default UsuariosList;
