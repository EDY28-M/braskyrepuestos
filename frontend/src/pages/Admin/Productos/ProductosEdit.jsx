import ProductForm from "../../../components/admin/ProductForm";
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  productService,
  categoryService,
  nombreMarcaService,
} from "../../../services/productService";
import ErrorAlert from "../../../components/common/ErrorAlert";
import ImageUploader from "../../../components/common/ImageUploader";
import FichaTecnicaEditor from "../../../components/FichaTecnicaEditor";
import { useProduct, useUpdateProduct } from "../../../hooks/useProducts";
import AppLoader from "../../../components/system/AppLoader";

const ProductosEdit = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  // React Query hooks
  const {
    data: producto,
    isLoading: loadingProduct,
    error: productError,
  } = useProduct(id);
  const updateMutation = useUpdateProduct();

  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [formData, setFormData] = useState({
    codigo: "",
    codigoComer: "",
    producto: "",
    descripcion: "",
    fichaTecnica: "",
    marcaId: "",
    categoryId: "",
    isActive: true,
  });
  const [autoGenCodigo, setAutoGenCodigo] = useState(false);
  const [autoGenCodigoComer, setAutoGenCodigoComer] = useState(false);
  const [preloadedCodes, setPreloadedCodes] = useState(null);
  const [productImages, setProductImages] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  // Cargar categorías y marcas
  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [cats, marcasData] = await Promise.all([
          categoryService.getAllCategories(),
          nombreMarcaService.getAllNombreMarcas(),
        ]);
        setCategorias(cats);
        setMarcas(marcasData);
      } catch (err) {
        console.error("Error al cargar categorías/marcas:", err);
      } finally {
        setLoadingMeta(false);
      }
    };
    loadMeta();
  }, []);

  // Precargar códigos disponibles para AUTOGEN instantáneo
  useEffect(() => {
    let cancelled = false;
    productService
      .generateCodes()
      .then((codes) => {
        if (!cancelled) setPreloadedCodes(codes);
      })
      .catch((err) => {
        if (!cancelled) console.error("Error al precargar códigos:", err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Poblar formulario cuando el producto carga
  useEffect(() => {
    if (producto) {
      setFormData({
        codigo: producto.codigo || "",
        codigoComer: producto.codigoComer || "",
        producto: producto.producto || "",
        descripcion: producto.descripcion || "",
        fichaTecnica: producto.fichaTecnica || "",
        marcaId: producto.marcaId || "",
        categoryId: producto.categoryId || "",
        isActive: producto.isActive !== undefined ? producto.isActive : true,
      });

      // Cargar imágenes existentes en orden
      const initialImages = [];
      if (producto.imagenPrincipal)
        initialImages.push(producto.imagenPrincipal);
      if (producto.imagen2) initialImages.push(producto.imagen2);
      if (producto.imagen3) initialImages.push(producto.imagen3);
      if (producto.imagen4) initialImages.push(producto.imagen4);
      setProductImages(initialImages);
    }
  }, [producto]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleAutoGenCodigoChange = (e) => {
    const checked = e.target.checked;
    setAutoGenCodigo(checked);
    if (checked) {
      if (preloadedCodes) {
        setFormData((prev) => ({ ...prev, codigo: preloadedCodes.codigo }));
      } else {
        productService
          .generateCodes()
          .then((codes) => {
            setPreloadedCodes(codes);
            setFormData((prev) => ({ ...prev, codigo: codes.codigo }));
          })
          .catch((err) => {
            console.error("Error al generar código:", err);
            setError("Error al generar código automático");
          });
      }
    }
  };

  const handleAutoGenCodigoComChange = (e) => {
    const checked = e.target.checked;
    setAutoGenCodigoComer(checked);
    if (checked) {
      if (preloadedCodes) {
        setFormData((prev) => ({
          ...prev,
          codigoComer: preloadedCodes.codigoComer,
        }));
      } else {
        productService
          .generateCodes()
          .then((codes) => {
            setPreloadedCodes(codes);
            setFormData((prev) => ({
              ...prev,
              codigoComer: codes.codigoComer,
            }));
          })
          .catch((err) => {
            console.error("Error al generar código comercial:", err);
            setError("Error al generar código comercial automático");
          });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validaciones
    if (!formData.codigo.trim()) {
      setError("El código es obligatorio");
      return;
    }

    if (!formData.codigoComer.trim()) {
      setError("El código comercial es obligatorio");
      return;
    }

    if (!formData.producto.trim()) {
      setError("El nombre del producto es obligatorio");
      return;
    }

    if (!formData.marcaId) {
      setError("Debes seleccionar una marca");
      return;
    }

    // Preparar payload con PascalCase y URLs de imágenes (ya no Base64)
    const productData = {
      Codigo: formData.codigo.trim(),
      CodigoComer: formData.codigoComer.trim(),
      Producto: formData.producto.trim(),
      Descripcion: (formData.descripcion || "").trim(),
      FichaTecnica: (formData.fichaTecnica || "").trim(),
      MarcaId: parseInt(formData.marcaId),
      CategoryId: parseInt(formData.categoryId),
      IsActive: formData.isActive,
      ImagenPrincipal: productImages[0] || "",
      Imagen2: productImages[1] || "",
      Imagen3: productImages[2] || "",
      Imagen4: productImages[3] || "",
    };

    // Determinar URL de retorno (mantener paginación)
    const backUrl = location.state?.max
      ? `/admin/productos?${location.state.max}`
      : "/admin/productos";

    // Usar mutation de React Query
    updateMutation.mutate(
      { id, productData },
      {
        onSuccess: () => {
          navigate(backUrl);
        },
        onError: (err) => {
          let errorMessage = "Error al actualizar el producto";
          if (err.response?.data) {
            const data = err.response.data;
            if (data.errors && typeof data.errors === "object") {
              const errors = Object.values(data.errors).flat();
              errorMessage =
                errors.length > 0 ? errors.join(", ") : "Error de validación";
            } else if (data.message) {
              errorMessage = data.message;
            } else if (data.title) {
              errorMessage = data.title;
            } else if (typeof data === "string") {
              errorMessage = data;
            }
          }
          setError(errorMessage);
        },
      },
    );
  };

  const loading = loadingProduct || loadingMeta;
  const saving = updateMutation.isPending;

  // Mostrar error de carga del producto
  const displayError =
    error || (productError ? "Error al cargar el producto" : null);

  // Determinar URL de retorno para botón Cancelar
  const backUrl = location.state?.max
    ? `/admin/productos?${location.state.max}`
    : "/admin/productos";

  // Skeleton loader en lugar de pantalla blanca
  if (loading) {
    return <AppLoader variant="content" />;
  }

  return (
    <ProductForm
      editing={true}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={() => navigate(backUrl)}
      backTo={backUrl}
      categories={categorias}
      brands={marcas}
      images={productImages}
      onImagesChange={setProductImages}
      onFichaChange={(value) =>
        setFormData((prev) => ({ ...prev, fichaTecnica: value }))
      }
      autoCodigo={autoGenCodigo}
      autoComercial={autoGenCodigoComer}
      onAutoCodigo={handleAutoGenCodigoChange}
      onAutoComercial={handleAutoGenCodigoComChange}
      error={displayError}
      onClearError={clearError}
      saving={saving}
    />
  );
};

export default ProductosEdit;
