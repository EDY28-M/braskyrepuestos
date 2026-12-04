import { AlertCircle, Info, X } from "lucide-react";
const ErrorAlert = ({
  error,
  onClose,
  title = "Error",
  variant = "error",
  children,
}) => {
  if (!error) return null;
  const Icon = variant === "info" ? Info : AlertCircle;
  return (
    <div
      className={`system-alert ${variant} mb-4 border rounded-md p-4 ${variant === "error" ? "bg-red-50 border-red-200 text-red-700" : variant === "warning" ? "bg-yellow-50 border-yellow-200 text-yellow-800" : "bg-blue-50 border-blue-200 text-blue-800"}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-start gap-3">
        <Icon size={20} className="shrink-0" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm mb-1">{title}</h3>
          <p className="text-sm leading-relaxed">{error}</p>
          {children && <div className="mt-3">{children}</div>}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 shrink-0"
            aria-label="Cerrar alerta"
            title="Cerrar"
          >
            <X size={17} />
          </button>
        )}
      </div>
    </div>
  );
};
export const ErrorAlertInline = ({ error, className = "" }) =>
  error ? (
    <p className={`text-red-600 text-xs mt-1 ${className}`} role="alert">
      {error}
    </p>
  ) : null;
export default ErrorAlert;
