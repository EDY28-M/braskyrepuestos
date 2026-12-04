import { ShieldX } from "lucide-react";
import { Action } from "../../components/admin/Controls";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const VendedorAccessDenied = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="access-denied">
      <ShieldX size={35} />
      <h1>Acceso Denegado</h1>
      <p>No tienes permisos para acceder a esta sección.</p>
      <small>Tu rol actual: {user?.role || "Desconocido"}</small>
      <Action
        onClick={() => navigate("/vendedor/productos", { replace: true })}
      >
        Ir a Mis Productos
      </Action>
      <p className="access-help">
        Si necesitas acceso a más funciones, contacta al administrador del
        sistema.
      </p>
    </div>
  );
};

export default VendedorAccessDenied;
