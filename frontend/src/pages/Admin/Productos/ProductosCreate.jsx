import ProductForm from "../../../components/admin/ProductForm";
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  productService,
  categoryService,
  nombreMarcaService,
} from "../../../services/productService";
import ErrorAlert from "../../../components/common/ErrorAlert";
import ImageUploader from "../../../components/common/ImageUploader";
import FichaTecnicaEditor from "../../../components/FichaTecnicaEditor";
import { useCreateProduct } from "../../../hooks/useProducts";

const ProductosCreate = () => {
  const navigate = useNavigate();
  const createProduct = useCreateProduct();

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  useEffect(() => {
    loadCategorias();
    loadMarcas();
  }, []);

  // Precargar códigos disponibles al montar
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

  const loadCategorias = async () => {
    try {
      const data = await categoryService.getAllCategories();
      setCategorias(data);
    } catch (err) {
      console.error("Error al cargar categorías:", err);
    }
  };

  const loadMarcas = async () => {
    try {
      const data = await nombreMarcaService.getAllNombreMarcas();
      setMarcas(data);
    } catch (err) {
      console.error("Error al cargar marcas:", err);
    }
  };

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
    } else {
      setFormData((prev) => ({ ...prev, codigo: "" }));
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
    } else {
      setFormData((prev) => ({ ...prev, codigoComer: "" }));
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

    if (!formData.categoryId) {
      setError("Debes seleccionar una categoría");
      return;
    }

    try {
      setLoading(true);

      // Preparar payload con URLs de imágenes (ya no Base64)
      const productData = {
        Codigo: formData.codigo.trim(),
        CodigoComer: formData.codigoComer.trim(),
        Producto: formData.producto.trim(),
        Descripcion: (formData.descripcion || "").trim(),
        FichaTecnica: (formData.fichaTecnica || "").trim(),
        ImagenPrincipal: productImages[0] || null,
        Imagen2: productImages[1] || null,
        Imagen3: productImages[2] || null,
        Imagen4: productImages[3] || null,
        MarcaId: parseInt(formData.marcaId),
        CategoryId: parseInt(formData.categoryId),
      };

      // Usar el hook de React Query para crear el producto
      // Esto automáticamente invalidará la caché y actualizará la lista
      // La notificación de éxito se maneja en el hook useCreateProduct
      await createProduct.mutateAsync(productData);

      navigate("/admin/productos");
    } catch (err) {
      console.error("❌ ERROR AL CREAR PRODUCTO:", err);

      // Extraer mensaje de error del backend
      let errorMessage = "Error al crear el producto";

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
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProductForm
      editing={false}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/productos")}
      backTo={"/admin/productos"}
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
      error={error}
      onClearError={clearError}
      saving={loading || createProduct.isPending}
    />
  );
};

export default ProductosCreate;
