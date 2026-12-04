import { PageHeader } from "../system/Primitives";
import { Panel, Field, FormActions, BackLink } from "./Controls";
import ImageUploader from "../common/ImageUploader";
import FichaTecnicaEditor from "../FichaTecnicaEditor";
import ErrorAlert from "../common/ErrorAlert";
import { useState } from "react";

export default function ProductForm({
  editing = false,
  values,
  onChange,
  onSubmit,
  onCancel,
  backTo = "/admin/productos",
  categories,
  brands,
  images,
  onImagesChange,
  onFichaChange,
  autoCodigo,
  autoComercial,
  onAutoCodigo,
  onAutoComercial,
  error,
  onClearError,
  saving,
}) {
  const [uploading, setUploading] = useState(false);
  return (
    <div className="min-w-0">
      <BackLink to={backTo} />
      <PageHeader
        title={editing ? "Editar producto" : "Crear producto"}
        description={
          editing
            ? "Actualiza la información y la presentación de tu repuesto."
            : "Registra un repuesto y prepara su presentación en el catálogo."
        }
      />
      <form onSubmit={event => {
        if (uploading) { event.preventDefault(); return; }
        onSubmit(event);
      }}>
        {error && (
          <ErrorAlert
            error={error}
            onClose={onClearError}
            title="Revisa los datos del producto"
          />
        )}
        <div className="admin-layout-grid grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="product-form-main min-w-0">
            <Panel icon="products" title="Información del producto" description="Identifica el repuesto con su nombre y sus referencias.">
              <section className="form-section p-6">
                <div className="admin-form-grid grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="admin-field flex min-w-0 flex-col gap-2">
                    <div className="field-label-row flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
                      <label htmlFor="codigo">
                        Código<span className="required-mark"> *</span>
                      </label>
                      <label className="auto-code text-muted-foreground inline-flex items-center gap-1.5 text-xs font-normal">
                        <input
                          type="checkbox"
                          aria-label="Generar código automáticamente"
                          checked={autoCodigo}
                          onChange={onAutoCodigo}
                          className="size-3.5 accent-primary"
                        />
                        Automático
                      </label>
                    </div>
                    <input
                      id="codigo"
                      name="codigo"
                      aria-label="Código"
                      required
                      value={values.codigo}
                      onChange={onChange}
                      disabled={autoCodigo}
                      placeholder="Ej. BK-00001"
                    />
                  </div>
                  <div className="admin-field flex min-w-0 flex-col gap-2">
                    <div className="field-label-row flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
                      <label htmlFor="codigoComer">
                        Código comercial
                        <span className="required-mark"> *</span>
                      </label>
                      <label className="auto-code text-muted-foreground inline-flex items-center gap-1.5 text-xs font-normal">
                        <input
                          type="checkbox"
                          aria-label="Generar código comercial automáticamente"
                          checked={autoComercial}
                          onChange={onAutoComercial}
                          className="size-3.5 accent-primary"
                        />
                        Automático
                      </label>
                    </div>
                    <input
                      id="codigoComer"
                      name="codigoComer"
                      aria-label="Código comercial"
                      required
                      value={values.codigoComer}
                      onChange={onChange}
                      disabled={autoComercial}
                      placeholder="Ej. RP-1001"
                    />
                  </div>
                  <Field
                    id="producto"
                    label="Nombre del producto"
                    required
                    className="full-width sm:col-span-2"
                  >
                    <input
                      id="producto"
                      name="producto"
                      aria-label="Nombre del producto"
                      required
                      value={values.producto}
                      onChange={onChange}
                      placeholder="Ej. Filtro de aceite"
                    />
                  </Field>
                  <Field id="marcaId" label="Marca" required>
                    <select
                      id="marcaId"
                      name="marcaId"
                      aria-label="Marca"
                      required
                      value={values.marcaId}
                      onChange={onChange}
                    >
                      <option value="">Seleccionar marca</option>
                      {brands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                          {brand.nombre}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field id="categoryId" label="Categoría" required={!editing}>
                    <select
                      id="categoryId"
                      name="categoryId"
                      aria-label="Categoría"
                      required={!editing}
                      value={values.categoryId}
                      onChange={onChange}
                    >
                      <option value="">Seleccionar categoría</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name || category.nombre}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    id="descripcion"
                    label="Descripción"
                    className="full-width sm:col-span-2"
                    hint={`${values.descripcion.length} / 5000 caracteres`}
                  >
                    <textarea
                      id="descripcion"
                      name="descripcion"
                      aria-label="Descripción"
                      rows={4}
                      maxLength={5000}
                      value={values.descripcion}
                      onChange={onChange}
                      placeholder="Describe la aplicación y los detalles del repuesto…"
                    />
                  </Field>
                </div>
              </section>
              <section className="form-section border-t p-6">
                <FichaTecnicaEditor
                  value={values.fichaTecnica}
                  onChange={onFichaChange}
                />
              </section>
            </Panel>
          </div>
          <aside className="product-form-side flex min-w-0 flex-col gap-6">
            <Panel
              icon="documents"
              tone="amber"
              title="Imágenes del producto"
              description="Sube hasta cuatro fotos o agrega sus enlaces."
            >
              <div className="form-section px-6 pb-6">
                <ImageUploader
                  images={images}
                  onChange={onImagesChange}
                  maxImages={4}
                  onBusyChange={setUploading}
                />
              </div>
            </Panel>
            <Panel icon="published" tone="green" title="Publicación">
              <div className="form-section px-6 pb-6">
                <label className="form-checkbox flex items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    id="isActive"
                    name="isActive"
                    aria-label="Activo"
                    checked={values.isActive}
                    onChange={onChange}
                    className="mt-0.5 size-4 accent-primary"
                  />
                  <span>
                    Producto activo
                    <small className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                      Los productos activos con imagen pueden mostrarse en el
                      catálogo público.
                    </small>
                  </span>
                </label>
              </div>
            </Panel>
          </aside>
        </div>
        <FormActions
          saving={saving || uploading}
          onCancel={onCancel}
          label={editing ? "Guardar cambios" : "Guardar producto"}
        />
      </form>
    </div>
  );
}
