import EntityForm from "../../../components/admin/EntityForm";
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ErrorAlert from "../../../components/common/ErrorAlert";
import { useCreateUser } from "../../../hooks/useUsers";

const UsuariosCreate = () => {
  const navigate = useNavigate();
  const createMutation = useCreateUser();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    roleId: 1, // Default: Administrador (ID 1)
  });
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validaciones
    if (!formData.username.trim()) {
      setError("El nombre de usuario es obligatorio");
      return;
    }
    if (!formData.email.trim()) {
      setError("El email es obligatorio");
      return;
    }
    if (!formData.password) {
      setError("La contraseña es obligatoria");
      return;
    }
    if (formData.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    const payload = {
      Username: formData.username.trim(),
      Email: formData.email.trim(),
      Password: formData.password,
      RoleId: parseInt(formData.roleId),
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        navigate("/admin/usuarios");
      },
      onError: (err) => {
        let errorMessage = "Error al crear el usuario";
        if (err.response?.data) {
          if (err.response.data.errors) {
            const errors = Object.values(err.response.data.errors).flat();
            errorMessage = errors.join(", ");
          } else if (err.response.data.message) {
            errorMessage = err.response.data.message;
          }
        }
        setError(errorMessage);
      },
    });
  };

  const loading = createMutation.isPending;

  return (
    <EntityForm
      title="Crear Usuario"
      description="Prepara el acceso de un nuevo integrante del equipo."
      sectionTitle="Datos de acceso"
      backTo="/admin/usuarios"
      fields={[
        {
          name: "username",
          label: "Nombre de usuario",
          required: true,
          placeholder: "Ej. juan.perez",
          autoComplete: "off",
        },
        {
          name: "email",
          label: "Correo electrónico",
          type: "email",
          required: true,
          placeholder: "nombre@empresa.com",
          autoComplete: "email",
        },
        {
          name: "password",
          label: "Contraseña",
          type: "password",
          required: true,
          autoComplete: "new-password",
          hint: "Debe contener al menos 6 caracteres.",
        },
        {
          name: "confirmPassword",
          label: "Confirmar contraseña",
          type: "password",
          required: true,
          autoComplete: "new-password",
        },
        {
          name: "roleId",
          label: "Rol",
          type: "select",
          wide: true,
          options: [
            { value: 1, label: "Administrador" },
            { value: 2, label: "Vendedor" },
          ],
        },
      ]}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/usuarios")}
      error={error}
      onClearError={clearError}
      saving={loading}
      submitText="Guardar Usuario"
      aside="Administrador puede gestionar el catálogo y el equipo. Vendedor dispone de acceso de consulta a los productos."
    />
  );
};

export default UsuariosCreate;
