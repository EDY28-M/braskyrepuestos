import EntityForm from "../../../components/admin/EntityForm";
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ErrorAlert from "../../../components/common/ErrorAlert";
import { useCreateCategory } from "../../../hooks/useCategories";
import {
  validateCategoryName,
  getCategoryFormError,
} from "../../../utils/categoryForm";

const CategoriasCreate = () => {
  const navigate = useNavigate();
  const createMutation = useCreateCategory();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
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

    const nameError = validateCategoryName(formData.name);
    if (nameError) {
      setError(nameError);
      return;
    }

    const payload = {
      Name: formData.name.trim(),
      Description: formData.description?.trim() || null,
      IsActive: true,
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        navigate("/admin/categorias");
      },
      onError: (err) => {
        setError(getCategoryFormError(err, "No se pudo crear la categoría."));
      },
    });
  };

  const loading = createMutation.isPending;

  return (
    <EntityForm
      title="Crear Categoría"
      description="Organiza tus repuestos en una nueva categoría."
      sectionTitle="Información de la categoría"
      backTo="/admin/categorias"
      fields={[
        {
          name: "name",
          label: "Nombre",
          required: true,
          wide: true,
          placeholder: "Ej. Sistema de frenos",
          hint: "Usa un nombre con letras y al menos 3 caracteres.",
        },
        {
          name: "description",
          label: "Descripción",
          type: "textarea",
          wide: true,
          placeholder: "¿Qué repuestos incluirá esta categoría?",
        },
      ]}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/categorias")}
      error={error}
      onClearError={clearError}
      saving={loading}
      submitText="Guardar Categoría"
      aside="Las categorías ayudan a encontrar tus productos en el catálogo. Elige un nombre breve y reconocible."
    />
  );
};

export default CategoriasCreate;
