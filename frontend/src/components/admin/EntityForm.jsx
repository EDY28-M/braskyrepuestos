import { Info } from "lucide-react";
import { PageHeader } from "../system/Primitives";
import { Panel, Field, FormActions, BackLink } from "./Controls";
import ErrorAlert from "../common/ErrorAlert";

export default function EntityForm({
  title,
  description,
  sectionTitle,
  fields,
  values,
  onChange,
  onSubmit,
  onCancel,
  backTo,
  error,
  onClearError,
  saving,
  submitText,
  aside,
}) {
  return (
    <div className="min-w-0">
      <BackLink to={backTo} />
      <PageHeader title={title} description={description} />
      <form onSubmit={onSubmit}>
        <div className="entity-form-layout grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]">
          <Panel
            title={sectionTitle}
            description="Completa los datos para mantener tu catálogo organizado."
          >
            <div className="form-section p-6">
              {error && (
                <ErrorAlert
                  error={error}
                  onClose={onClearError}
                  title="No se pudo guardar"
                />
              )}
              <div className="admin-form-grid grid grid-cols-1 gap-6 sm:grid-cols-2">
                {fields.map((field) =>
                  field.type === "checkbox" ? (
                    <label key={field.name} className="form-checkbox flex items-start gap-3 text-sm sm:col-span-2">
                      <input
                        type="checkbox"
                        name={field.name}
                        aria-label={field.label}
                        checked={Boolean(values[field.name])}
                        onChange={onChange}
                        className="mt-0.5 size-4 accent-primary"
                      />
                      <span>
                        {field.label}
                        <small className="text-muted-foreground mt-1 block text-xs leading-relaxed">{field.hint}</small>
                      </span>
                    </label>
                  ) : (
                    <Field
                      key={field.name}
                      id={field.name}
                      label={field.label}
                      required={field.required}
                      hint={field.hint}
                      className={field.wide ? "full-width sm:col-span-2" : ""}
                    >
                      {field.type === "textarea" ? (
                        <textarea
                          id={field.name}
                          name={field.name}
                          rows={4}
                          value={values[field.name]}
                          onChange={onChange}
                          placeholder={field.placeholder}
                          aria-label={field.label}
                          required={field.required}
                        />
                      ) : field.type === "select" ? (
                        <select
                          id={field.name}
                          name={field.name}
                          value={values[field.name]}
                          onChange={onChange}
                          aria-label={field.label}
                          required={field.required}
                        >
                          {field.options.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={field.name}
                          name={field.name}
                          type={field.type || "text"}
                          value={values[field.name]}
                          onChange={onChange}
                          placeholder={field.placeholder}
                          autoComplete={field.autoComplete}
                          required={field.required}
                          aria-label={field.label}
                        />
                      )}
                    </Field>
                  ),
                )}
              </div>
            </div>
          </Panel>
          <aside className="form-aside rounded-xl border bg-muted/30 p-6 text-sm">
            <Info className="text-muted-foreground mb-4 size-5" aria-hidden="true" />
            <h2 className="font-medium">Antes de guardar</h2>
            <p className="text-muted-foreground mt-2 leading-relaxed">{aside}</p>
            <p className="text-muted-foreground mt-3 leading-relaxed">
              Puedes volver al listado para revisar o modificar este registro.
            </p>
          </aside>
        </div>
        <div>
          <FormActions saving={saving} onCancel={onCancel} label={submitText} />
        </div>
      </form>
    </div>
  );
}
