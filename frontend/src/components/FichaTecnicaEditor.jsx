import { Plus, Trash2 } from "lucide-react";
import { Action } from "./admin/Controls";

const FichaTecnicaEditor = ({ value, onChange }) => {
  // The product loads asynchronously. Derive the editor from its current value
  // so saved specifications appear when the edit form receives the product.
  let items = [];
  try {
    const parsed = value ? JSON.parse(value) : [];
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    // Existing plain text remains untouched until the user edits the fields.
  }

  const addItem = () => {
    const newItems = [...items, { label: "", value: "" }];
    onChange(JSON.stringify(newItems));
  };

  const removeItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange(JSON.stringify(newItems));
  };

  const updateItem = (index, field, val) => {
    const newItems = items.map((item, i) =>
      i === index ? { ...item, [field]: val } : item,
    );
    onChange(JSON.stringify(newItems));
  };

  return (
    <div className="technical-editor">
      <div className="form-section-heading technical-heading">
        <div>
          <h2>Ficha técnica</h2>
          <p>
            Agrega las especificaciones que ayudan a identificar el repuesto.
          </p>
        </div>
        <Action variant="secondary" icon={Plus} onClick={addItem}>
          Agregar Campo
        </Action>
      </div>
      {items.length ? (
        <div className="technical-rows">
          {items.map((item, index) => (
            <div className="technical-row" key={index}>
              <input
                className="admin-input"
                aria-label={"Nombre de especificación " + (index + 1)}
                placeholder="Etiqueta (ej: Material)"
                value={item.label}
                onChange={(e) => updateItem(index, "label", e.target.value)}
              />
              <input
                className="admin-input"
                aria-label={"Valor de especificación " + (index + 1)}
                placeholder="Valor (ej: Aluminio Brazed)"
                value={item.value}
                onChange={(e) => updateItem(index, "value", e.target.value)}
              />
              <button
                className="table-action delete"
                type="button"
                onClick={() => removeItem(index)}
                aria-label={"Eliminar especificación " + (index + 1)}
                title="Eliminar campo"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="technical-empty">
          Sin especificaciones. Puedes agregar campos como material, medida o
          compatibilidad.
        </p>
      )}
    </div>
  );
};

export default FichaTecnicaEditor;
