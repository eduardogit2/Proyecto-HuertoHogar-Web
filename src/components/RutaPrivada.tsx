import { useAuth } from '../context/AuthContext';
import { Navigate, Outlet } from 'react-router-dom';

interface Props {
    rolesPermitidos?: string[];
}

export default function RutaPrivada({ rolesPermitidos }: Props) {
  const { usuarioActual, loadingAuth } = useAuth();

  if (loadingAuth) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{minHeight: '80vh'}}>
            <div className="spinner-border text-success" role="status">
                <span className="visually-hidden">Cargando...</span>
            </div>
        </div>
      );
  }

  if (!usuarioActual) {
    return <Navigate to="/ingreso" replace />;
  }

  if (rolesPermitidos && rolesPermitidos.length > 0) {
      let tienePermiso = false;

      if (usuarioActual.esAdmin && rolesPermitidos.includes('ADMIN')) tienePermiso = true;
      if (usuarioActual.esVendedor && rolesPermitidos.includes('VENDEDOR')) tienePermiso = true;
      
      if (!usuarioActual.esAdmin && !usuarioActual.esVendedor && rolesPermitidos.includes('USER')) tienePermiso = true;

      if (!tienePermiso) {
        return <Navigate to="/" replace />;
      }
  }

  return <Outlet />;
}