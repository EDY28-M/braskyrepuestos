import EntityForm from "../../../components/admin/EntityForm";
import { useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ErrorAlert from "../../../components/common/ErrorAlert";
import { useCategory, useUpdateCategory } from "../../../hooks/useCategories";
import {
  validateCategoryName,
  getCategoryFormError,
} from "../../../utils/categoryForm";
import AppLoader from "../../../components/system/AppLoader";

const CategoriasEdit = () => {
  const { id } = useParams();
  const {
    data: categoria,
    isLoading: loadingData,
    error: queryError,
  } = useCategory(id);

  if (loadingData) return <AppLoader variant="content" />;
  if (!categoria) return <ErrorAlert error={queryError ? "Error al cargar la categoría" : "Categoría no encontrada"} title="No se pudo editar la categoría" />;

  return <CategoryEditForm key={`${id}-${categoria.updatedAt || ""}`} id={id} categoria={categoria} />;
};

function CategoryEditForm({ id, categoria }) {
  const navigate = useNavigate();
  const updateMutation = useUpdateCategory();

  const [formData, setFormData] = useState(() => ({
    name: categoria.name || "",
    description: categoria.description || "",
    isActive: categoria.isActive ?? true,
  }));
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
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

    updateMutation.mutate(
      {
        id,
        categoryData: {
          Name: formData.name.trim(),
          Description: formData.description?.trim() || null,
          IsActive: formData.isActive,
        },
      },
      {
        onSuccess: () => {
          navigate("/admin/categorias");
        },
        onError: (err) => {
          setError(
            getCategoryFormError(err, "No se pudo actualizar la categoría."),
          );
        },
      },
    );
  };

  const saving = updateMutation.isPending;

  return (
    <EntityForm
      title="Editar Categoría"
      description="Actualiza la información de esta categoría."
      sectionTitle="Información de la categoría"
      backTo="/admin/categorias"
      fields={[
        {
          name: "name",
          label: "Nombre",
          required: true,
          wide: true,
          hint: "Usa un nombre con letras y al menos 3 caracteres.",
        },
        {
          name: "description",
          label: "Descripción",
          type: "textarea",
          wide: true,
        },
        {
          name: "isActive",
          label: "Publicar en la web",
          type: "checkbox",
          hint: "Las categorías ocultas no aparecen en el sitio público, aunque tengan imagen y estén entre las primeras posiciones.",
        },
      ]}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/categorias")}
      error={error}
      onClearError={clearError}
      saving={saving}
      submitText="Actualizar Categoría"
      aside="Al cambiar el nombre, se actualizará la forma de identificar esta categoría en el catálogo."
    />
  );
}

export default CategoriasEdit;
