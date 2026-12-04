import EntityForm from "../../../components/admin/EntityForm";
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ErrorAlert from "../../../components/common/ErrorAlert";
import { useBrand, useUpdateBrand } from "../../../hooks/useBrands";
import AppLoader from "../../../components/system/AppLoader";

const NombreMarcaEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const {
    data: marca,
    isLoading: loadingData,
    error: queryError,
  } = useBrand(id);
  const updateMutation = useUpdateBrand();

  const [formData, setFormData] = useState({
    nombre: "",
    isActive: true,
  });
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  // Poblar formulario cuando carga la marca
  useEffect(() => {
    if (marca) {
      setFormData({
        nombre: marca.nombre || "",
        isActive: marca.isActive ?? true,
      });
    }
  }, [marca]);

  const handleChange = (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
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
      IsActive: formData.isActive,
    };

    updateMutation.mutate(
      { id, brandData: payload },
      {
        onSuccess: () => {
          navigate("/admin/nombre-marca");
        },
        onError: (err) => {
          setError(
            err.response?.data?.message || "Error al actualizar la marca",
          );
        },
      },
    );
  };

  const loading = loadingData;
  const saving = updateMutation.isPending;
  const displayError =
    error || (queryError ? "Error al cargar la marca" : null);

  if (loading) {
    return <AppLoader variant="content" />;
  }

  return (
    <EntityForm
      title="Editar Marca"
      description="Mantén actualizados los datos de esta marca."
      sectionTitle="Información de la marca"
      backTo="/admin/nombre-marca"
      fields={[
        {
          name: "nombre",
          label: "Nombre de la marca",
          required: true,
          wide: true,
        },
        {
          name: "isActive",
          label: "Activo",
          type: "checkbox",
          hint: "Mantén activa la marca para utilizarla en el catálogo.",
        },
      ]}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/nombre-marca")}
      error={displayError}
      onClearError={clearError}
      saving={saving}
      submitText="Actualizar Marca"
      aside="Puedes cambiar el nombre y el estado de la marca sin volver a crear sus productos."
    />
  );
};

export default NombreMarcaEdit;
