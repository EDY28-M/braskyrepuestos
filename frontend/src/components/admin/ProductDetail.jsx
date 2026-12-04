import { X, ImageOff, ChevronLeft, ChevronRight, ArrowUpRight, PencilLine, Star, Wrench } from "lucide-react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "../ui/dialog-legacy.jsx";
import { usePermissions } from "../../hooks/usePermissions";
import { PERMISSIONS } from "../../utils/permissions";
import "../../styles/product-detail.css";

export default function ProductDetail({
  product, title, images, selectedImage, imageErrors,
  onImageChange, onImageError, onClose, specifications,
}) {
  const { can } = usePermissions();
  const canEdit = can(PERMISSIONS.PRODUCTOS_EDIT);
  const availableImages = images.filter(url => !imageErrors.has(url));
  const selectedIndex = Math.max(0, availableImages.indexOf(selectedImage));
  const changeImage = direction => onImageChange(availableImages[(selectedIndex + direction + availableImages.length) % availableImages.length]);
  const specs = Array.isArray(specifications) ? specifications : [];

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent hideClose className={`admin-product-dialog product-sheet-dialog${availableImages.length > 1 ? " has-multiple-images" : ""}`}>
        <div className="product-sheet">
          <div className="product-sheet-top">
            <nav className="product-sheet-breadcrumb" aria-label="Ruta del producto">
              <span>Panel</span>
              <span className="product-sheet-sep" aria-hidden="true">/</span>
              {product.categoryName && (
                <>
                  <span>{product.categoryName}</span>
                  <span className="product-sheet-sep" aria-hidden="true">/</span>
                </>
              )}
              <strong title={title}>{title}</strong>
            </nav>
            <button type="button" className="product-sheet-close" onClick={onClose} aria-label="Cerrar detalle">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="product-sheet-grid">
            <div className="product-sheet-gallery">
              <div className="product-sheet-photo">
                <div className="product-photo-badges">
                  {product.categoryName && <span className="product-photo-badge is-brand">{product.categoryName}</span>}
                  {product.marcaNombre && <span className="product-photo-badge is-dark">{product.marcaNombre}</span>}
                </div>

                {selectedImage && !imageErrors.has(selectedImage) ? (
                  <img key={selectedImage} src={selectedImage} alt={product.producto} onError={() => onImageError(selectedImage)} />
                ) : (
                  <div className="product-photo-empty"><ImageOff size={30} aria-hidden="true" /><p>Sin imagen disponible</p></div>
                )}

                {availableImages.length > 1 && (
                  <>
                    <button type="button" className="product-photo-nav is-prev" aria-label="Imagen anterior" onClick={() => changeImage(-1)}>
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button type="button" className="product-photo-nav is-next" aria-label="Imagen siguiente" onClick={() => changeImage(1)}>
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {availableImages.length > 1 && (
                <div className="product-sheet-thumbnails" role="group" aria-label="Fotos del producto">
                  {availableImages.map((url, index) => (
                    <button type="button" key={url + index} onClick={() => onImageChange(url)}
                      aria-label={`Ver imagen ${index + 1}`} aria-pressed={selectedImage === url}>
                      <img src={url} alt={`Vista ${index + 1}`} onError={() => onImageError(url)} />
                    </button>
                  ))}
                  <span className="sr-only" role="status" aria-live="polite">Foto {selectedIndex + 1} de {availableImages.length}</span>
                </div>
              )}
            </div>

            <aside className="product-sheet-info" aria-label="Información del producto">
              {product.marcaNombre && <p className="product-sheet-brand">{product.marcaNombre}</p>}
              <DialogTitle className="product-sheet-title">{title}</DialogTitle>
              <DialogDescription className="sr-only">
                Ficha del producto: códigos, estado en el catálogo, descripción y ficha técnica.
              </DialogDescription>

              <dl className="product-sheet-meta">
                <div><dt>SKU</dt><dd className="is-code">{product.codigo || "—"}</dd></div>
                {product.codigoComer && <div><dt>Código comercial</dt><dd className="is-code">{product.codigoComer}</dd></div>}
                <div><dt>Vendido por</dt><dd>BRAKSY Repuestos</dd></div>
                <div><dt>Categoría</dt><dd>{product.categoryName || "Sin categoría"}</dd></div>
              </dl>

              <hr className="product-sheet-rule" />

              {product.descripcion && <p className="product-sheet-description">{product.descripcion}</p>}

              <div className="product-sheet-status">
                <span className={`product-status-line ${product.isActive ? "is-on" : "is-off"}`}>
                  <span className="product-status-dot" aria-hidden="true" />
                  {product.isActive ? "Disponible en el catálogo" : "Fuera del catálogo"}
                </span>
                {product.isFeatured && (
                  <span className="product-featured-chip">
                    <Star size={11} aria-hidden="true" />
                    Destacado
                  </span>
                )}
              </div>

              <div className="product-sheet-actions">
                {canEdit && (
                  <Link className="product-sheet-cta is-primary" to={`/admin/productos/editar/${product.id}`}>
                    <PencilLine size={16} aria-hidden="true" />
                    Editar producto
                  </Link>
                )}
                <Link className={`product-sheet-cta ${canEdit ? "is-secondary" : "is-primary"}`} to="/repuestos" target="_blank" rel="noopener noreferrer">
                  Ver catálogo público
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>

              <section className="product-sheet-specs">
                <h3><Wrench size={13} aria-hidden="true" /> Ficha técnica</h3>
                {specs.length > 0 ? (
                  <dl>
                    {specs.map((item, index) => (
                      <div key={index}>
                        <dt>{item.label || item.Label || "Característica"}</dt>
                        <dd>{item.value || item.Value || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="product-sheet-empty-specs">Sin ficha técnica registrada.</p>
                )}
              </section>
            </aside>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
