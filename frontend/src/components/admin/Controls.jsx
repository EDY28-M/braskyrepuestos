import { Link } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Pencil, Trash2, PackageOpen, LoaderCircle, Search, X } from "lucide-react";
import { buttonVariants } from "../ui/button.tsx";
import { Card } from "../ui/card.tsx";
import { cn } from "../../lib/utils";

const actionVariants = { primary: "default", secondary: "outline", ghost: "ghost", danger: "destructive", "danger-ghost": "destructive" };

export function Action({ children, to, variant = "primary", icon: Icon, className = "", ...props }) {
  const cls = cn(buttonVariants({ variant: actionVariants[variant] || variant }), "admin-button", className);
  const content = <>{Icon && <Icon size={16} aria-hidden="true" />}{children}</>;
  return to ? <Link className={cls} to={to} {...props}>{content}</Link> : <button type="button" className={cls} {...props}>{content}</button>;
}

export function Panel({ title, description, action, children, className = "", footer }) {
  return <Card className={cn("admin-panel min-w-0 gap-0 py-0", className)}>
    {(title || action) && <header className="panel-heading flex flex-wrap items-start justify-between gap-4 px-6 py-6">
      <div className="panel-heading__main min-w-0">
        <h2 className="text-base font-medium leading-normal">{title}</h2>
        {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
      </div>
      {action}
    </header>}
    <div className="panel-content min-w-0">{children}</div>
    {footer && <footer className="panel-footer flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4 text-sm">{footer}</footer>}
  </Card>;
}

export function FilterBar({ title = "Filtros", query, onQuery, placeholder = "Buscar en la lista…", filters = [], onReset, count, children }) {
  const active = Boolean(query) || filters.some((filter) => filter.value && filter.value !== "todos" && filter.value !== "all");
  return <div className="filter-bar flex flex-wrap items-center gap-3 px-6 py-4" role="search" aria-label={title}>
    {typeof onQuery === "function" && <label className="filter-search border-input focus-within:ring-ring/50 relative flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border px-2.5 shadow-xs focus-within:ring-3 sm:max-w-sm">
      <Search size={16} className="text-muted-foreground shrink-0" aria-hidden="true" />
      <input type="search" value={query} onChange={(event) => onQuery(event.target.value)} placeholder={placeholder} aria-label={placeholder} className="placeholder:text-muted-foreground h-full w-full min-w-0 bg-transparent text-base outline-none md:text-sm" />
    </label>}
    {filters.map((filter) => <select key={filter.label} className="filter-select border-input h-9 max-w-full rounded-md border bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50" value={filter.value} onChange={(event) => filter.onChange(event.target.value)} aria-label={filter.label}>
      {filter.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>)}
    {children}
    {active && onReset && <button type="button" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "filter-reset")} onClick={onReset}><X size={13} aria-hidden="true" /> Limpiar</button>}
    {typeof count === "number" && <span className="filter-count text-muted-foreground ml-auto text-sm tabular-nums">{count.toLocaleString("es-PE")} {count === 1 ? "registro" : "registros"}</span>}
  </div>;
}

export function Field({ label, hint, required, children, id, className = "" }) {
  return <div className={cn("admin-field flex min-w-0 flex-col gap-2", className)}>
    <label htmlFor={id} className="text-sm font-medium leading-5">{label}{required && <span className="required-mark" aria-hidden="true"> *</span>}</label>
    {children}
    {hint && <p className="field-hint text-muted-foreground text-xs leading-relaxed">{hint}</p>}
  </div>;
}

export function RowActions({ editTo, editState, onDelete, onPrefetch }) {
  return <div className="row-actions flex items-center justify-end gap-1">
    {editTo && <Link className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "table-action")} to={editTo} state={editState} onMouseEnter={onPrefetch} onFocus={onPrefetch} aria-label="Editar registro" title="Editar"><Pencil size={16} /></Link>}
    {onDelete && <button className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "table-action delete text-destructive hover:bg-destructive/10 hover:text-destructive")} type="button" onClick={onDelete} aria-label="Eliminar registro" title="Eliminar"><Trash2 size={16} /></button>}
  </div>;
}

export function Toggle({ label, checked, disabled, onChange }) {
  return <label className="admin-switch relative inline-flex h-5 w-9 shrink-0 items-center rounded-full align-middle">
    <input className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" type="checkbox" role="switch" aria-label={label} checked={checked} disabled={disabled} onChange={onChange} />
    <span aria-hidden="true" className="pointer-events-none bg-input peer-checked:bg-primary peer-focus-visible:ring-ring/50 absolute inset-0 rounded-full transition-colors peer-focus-visible:ring-3 peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-background after:shadow-xs after:transition-transform peer-checked:after:translate-x-4" />
  </label>;
}

export function DataTable({ columns, children, empty, emptyMessage = "No hay registros para mostrar", footer }) {
  return <div className="admin-table-wrap min-w-0">
    <div className="table-scroll w-full overflow-x-auto">
      <table className="admin-table w-full caption-bottom text-sm [&_td]:border-b [&_td]:px-4 [&_td]:py-3 [&_td]:align-middle [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_tbody_tr:last-child_td]:border-0 [&_tbody_tr:hover]:bg-muted/50">
        <thead><tr>{columns.map((column, index) => {
          const alignment = typeof column === "string" ? "" : column.className || "";
          return <th key={typeof column === "string" ? column : index} scope="col" className={cn("h-14 border-y px-4 text-left align-middle font-medium whitespace-nowrap text-muted-foreground first:pl-6 last:pr-6", alignment, alignment === "align-right" && "text-right", alignment === "align-center" && "text-center")}>{typeof column === "string" ? column : column.label}</th>;
        })}</tr></thead>
        <tbody>{empty ? <tr><td colSpan={columns.length}><div className="table-empty text-muted-foreground flex min-h-44 flex-col items-center justify-center gap-3 px-4 py-10 text-center"><PackageOpen size={28} aria-hidden="true" /><p>{emptyMessage}</p></div></td></tr> : children}</tbody>
      </table>
    </div>
    {footer && <div className="table-footer flex flex-wrap items-center justify-between gap-4 border-t px-6 py-4 text-sm">{footer}</div>}
  </div>;
}

export function Pagination({ currentPage, totalPages, total, pageSize, setPageSize, onPage }) {
  const pages = Math.max(1, totalPages || 1);
  return <>
    <div className="pagination-count text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
      <span className="tabular-nums">{total.toLocaleString("es-PE")} registros</span>
      {setPageSize && <label className="flex items-center gap-2">Mostrar<select className="border-input text-foreground h-9 rounded-md border bg-background px-2 text-sm shadow-xs" aria-label="Registros por página" value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>{[7, 20, 50, 100].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>}
    </div>
    <nav className="pagination-nav flex items-center gap-1" aria-label="Paginación de resultados">
      <span className="text-muted-foreground mr-3 text-sm">Página <strong className="text-foreground font-medium">{currentPage}</strong> de {pages}</span>
      <button className={buttonVariants({ variant: "outline", size: "icon-sm" })} type="button" aria-label="Página anterior" onClick={() => onPage(Math.max(1, currentPage - 1))} disabled={currentPage <= 1}><ChevronLeft size={16} /></button>
      <button className={buttonVariants({ variant: "outline", size: "icon-sm" })} type="button" aria-label="Página siguiente" onClick={() => onPage(Math.min(pages, currentPage + 1))} disabled={currentPage >= pages}><ChevronRight size={16} /></button>
    </nav>
  </>;
}

export function FormActions({ saving, onCancel, label = "Guardar cambios" }) {
  return <div className="form-action-bar mt-6 flex flex-wrap items-center justify-between gap-4 border-t py-5">
    <span className="text-muted-foreground text-sm">Los campos con <b className="font-medium">*</b> son obligatorios.</span>
    <div className="flex items-center gap-3"><Action variant="secondary" onClick={onCancel}>Cancelar</Action><button className={cn(buttonVariants(), "admin-button")} type="submit" disabled={saving}>{saving && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}{saving ? "Guardando…" : label}</button></div>
  </div>;
}

export function BackLink({ to, children = "Volver al listado" }) {
  return <Link className="admin-back text-muted-foreground hover:text-foreground mb-4 inline-flex items-center gap-2 text-sm focus-visible:outline-2 focus-visible:outline-ring" to={to}><ArrowLeft size={15} aria-hidden="true" />{children}</Link>;
}
