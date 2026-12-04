import EntityForm from "../../../components/admin/EntityForm";
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ErrorAlert from "../../../components/common/ErrorAlert";
import { useCreateBrand } from "../../../hooks/useBrands";

const NombreMarcaCreate = () => {
  const navigate = useNavigate();
  const createMutation = useCreateBrand();

  const [formData, setFormData] = useState({
    nombre: "",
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

    if (!formData.nombre.trim()) {
      setError("El nombre de la marca es obligatorio");
      return;
    }

    const payload = {
      Nombre: formData.nombre.trim(),
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        navigate("/admin/nombre-marca");
      },
      onError: (err) => {
        let errorMessage = "Error al crear la marca";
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
      title="Crear Marca"
      description="Agrega una marca para identificar tus repuestos."
      sectionTitle="Información de la marca"
      backTo="/admin/nombre-marca"
      fields={[
        {
          name: "nombre",
          label: "Nombre de la marca",
          required: true,
          wide: true,
          placeholder: "Ej. Hyundai",
        },
      ]}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/nombre-marca")}
      error={error}
      onClearError={clearError}
      saving={loading}
      submitText="Guardar Marca"
      aside="El nombre de la marca aparecerá junto a los productos asociados. Comprueba su escritura antes de guardar."
    />
  );
};

export default NombreMarcaCreate;
