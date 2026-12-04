import { Plus, X, ImagePlus, Upload } from "lucide-react";
import { Action } from "../admin/Controls";
import { useState, useRef, useId } from "react";
import { prepareSiteImage, siteSettingsService } from "../../services/siteSettingsService";

const ImageUploader = ({ images = [], onChange, maxImages = 4, onBusyChange }) => {
  const [error, setError] = useState(null);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const uploadLock = useRef(false);
  const fileInput = useRef(null);
  const inputId = useId();
  const previews = images.filter((img) => typeof img === "string" && img.trim());

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadLock.current || images.length >= maxImages) return;
    uploadLock.current = true;
    setUploading(true);
    onBusyChange?.(true);
    setError(null);
    try {
      const url = await siteSettingsService.upload(await prepareSiteImage(file));
      onChange([...images, url]);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "No se pudo subir la imagen. Inténtalo de nuevo.");
    } finally {
      uploadLock.current = false;
      setUploading(false);
      onBusyChange?.(false);
    }
  };

  // Validar si es una URL válida
  const isValidUrl = (string) => {
    if (/^\/(?!\/)/.test(string)) return true;
    try {
      const url = new URL(string);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };

  const handleAddUrl = () => {
    if (uploadLock.current) return;
    setError(null);
    const url = urlInput.trim();

    if (!url) {
      setError("Ingresa una URL");
      return;
    }

    if (!isValidUrl(url)) {
      setError("URL no válida. Debe comenzar con http:// o https://");
      return;
    }

    if (images.length >= maxImages) {
      setError(`Máximo ${maxImages} imágenes permitidas`);
      return;
    }

    // Verificar duplicados
    if (images.includes(url)) {
      setError("Esta URL ya está agregada");
      return;
    }

    onChange([...images, url]);
    setUrlInput("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddUrl();
    }
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onChange(newImages);
    setError(null);
  };

  return (
    <div className="image-editor">
      {images.length < maxImages && (
        <div className="admin-field">
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label="Archivo de imagen del producto"
            className="sr-only"
            tabIndex={-1}
            disabled={uploading}
            onChange={handleUpload}
          />
          <Action variant="secondary" icon={Upload} disabled={uploading} onClick={() => fileInput.current?.click()}>
            {uploading ? "Subiendo imagen…" : "Subir imagen"}
          </Action>
          <p className="field-hint">PNG, JPG o WebP, hasta 8 MB. También puedes agregar un enlace.</p>
          <label htmlFor={inputId}>Enlace de la imagen</label>
          <div className="image-url-row">
            <input
              id={inputId}
              className="admin-input"
              type="text"
              inputMode="url"
              value={urlInput}
              disabled={uploading}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="https://ejemplo.com/repuesto.jpg"
            />
            <Action
              variant="secondary"
              onClick={handleAddUrl}
              disabled={uploading}
              aria-label="Agregar imagen"
            >
              <Plus size={16} />
            </Action>
          </div>
        </div>
      )}
      {uploading && <p role="status" className="field-hint">Subiendo imagen… Espera para guardar el producto.</p>}
      {error && (
        <p role="alert" className="editor-error">
          {error}
        </p>
      )}
      {previews.length ? (
        <div className="image-previews">
          {previews.map((preview, idx) => (
            <div key={preview} className="image-preview">
              <img
                src={preview}
                alt={"Imagen " + (idx + 1)}
                onError={(e) => {
                  e.currentTarget.style.visibility = "hidden";
                }}
              />
              <span>{idx === 0 ? "Principal" : "Imagen " + (idx + 1)}</span>
              <button
                type="button"
                disabled={uploading}
                onClick={() => removeImage(idx)}
                aria-label={"Eliminar imagen " + (idx + 1)}
                title="Eliminar imagen"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="image-editor-empty">
          <ImagePlus size={28} />
          <p>El producto aún no tiene imágenes</p>
          <small>Sube una foto o agrega un enlace para ver la vista previa.</small>
        </div>
      )}
      <p className="field-hint">
        {images.length} de {maxImages} imágenes. La primera será la imagen
        principal.
      </p>
    </div>
  );
};

export default ImageUploader;
