import EntityForm from "../../../components/admin/EntityForm";
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ErrorAlert from "../../../components/common/ErrorAlert";
import { useUser, useUpdateUser } from "../../../hooks/useUsers";
import AppLoader from "../../../components/system/AppLoader";

const UsuariosEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const {
    data: usuario,
    isLoading: loadingData,
    error: queryError,
  } = useUser(id);
  const updateMutation = useUpdateUser();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    role: "Vendedor",
  });
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  // Poblar formulario cuando carga el usuario
  useEffect(() => {
    if (usuario) {
      setFormData({
        username: usuario.username || "",
        email: usuario.email || "",
        role: usuario.role || "Vendedor",
      });
    }
  }, [usuario]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.username.trim()) {
      setError("El nombre de usuario es obligatorio");
      return;
    }
    if (!formData.email.trim()) {
      setError("El email es obligatorio");
      return;
    }

    updateMutation.mutate(
      {
        id,
        userData: { ...formData, roleId: formData.role === "Vendedor" ? 2 : 1 },
      },
      {
        onSuccess: () => {
          navigate("/admin/usuarios");
        },
        onError: (err) => {
          setError(
            err.response?.data?.message || "Error al actualizar el usuario",
          );
        },
      },
    );
  };

  const loading = loadingData;
  const saving = updateMutation.isPending;
  const displayError =
    error || (queryError ? "Error al cargar el usuario" : null);

  if (loading) {
    return <AppLoader variant="content" />;
  }

  return (
    <EntityForm
      title="Editar Usuario"
      description="Actualiza los datos y el acceso de este integrante."
      sectionTitle="Datos de acceso"
      backTo="/admin/usuarios"
      fields={[
        { name: "username", label: "Nombre de usuario", required: true },
        {
          name: "email",
          label: "Correo electrónico",
          type: "email",
          required: true,
        },
        {
          name: "role",
          label: "Rol",
          type: "select",
          wide: true,
          options: [
            { value: "Administrador", label: "Administrador" },
            { value: "Vendedor", label: "Vendedor" },
          ],
        },
      ]}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/usuarios")}
      error={displayError}
      onClearError={clearError}
      saving={saving}
      submitText="Actualizar Usuario"
      aside="Revisa el rol asignado: determina los módulos y las acciones disponibles para esta cuenta."
    />
  );
};

export default UsuariosEdit;
