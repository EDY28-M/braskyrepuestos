import { ShieldX } from "lucide-react";
import { Action } from "../../../components/admin/Controls";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { isAdmin, isVendedor } from "../../../utils/permissions";

const AccessDenied = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Determinar la ruta permitida según el rol del usuario
  const getAllowedRoute = () => {
    const userRole = user?.role;

    if (isAdmin(userRole)) {
      return "/admin/productos";
    } else if (isVendedor(userRole)) {
      return "/vendedor/productos";
    }

    // Fallback en caso de rol desconocido
    return "/admin/login";
  };

  const handleGoToAllowedRoute = () => {
    const allowedRoute = getAllowedRoute();
    navigate(allowedRoute, { replace: true });
  };

  return (
    <div className="access-denied mx-auto flex min-h-[60dvh] max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
      <ShieldX size={40} className="text-muted-foreground" aria-hidden="true" />
      <h1 className="text-2xl font-semibold tracking-tight">Acceso denegado</h1>
      <p className="text-muted-foreground text-sm">No tienes permisos para acceder a esta sección.</p>
      <small className="text-muted-foreground text-xs">Tu rol actual: {user?.role || "Desconocido"}</small>
      <Action onClick={handleGoToAllowedRoute}>Ir a Productos</Action>
      <p className="access-help text-muted-foreground mt-2 text-xs leading-relaxed">
        Si necesitas acceso a más funciones, contacta al administrador del
        sistema.
      </p>
    </div>
  );
};

export default AccessDenied;
