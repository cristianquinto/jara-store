import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/authContext';
import { rutaInicio, type Rol } from '../utils/roles';

interface ProtectedRouteProps {
  children: React.ReactElement;
  /** Roles que pueden ver la ruta. Sin lista: cualquier sesión. */
  rolesPermitidos?: Rol[];
}

// Protección de interfaz: oculta lo que el rol no puede usar. La protección real está en el backend,
// que rechaza con 403 cualquier petición fuera del rol aunque se llegue a la pantalla.
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, rolesPermitidos }) => {
  const { isAuthenticated, cargando, rolActivo, esAdmin } = useAuth();

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-marca border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-500">Cargando…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(rolActivo)) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-xs text-center max-w-md mx-auto my-12">
        <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
        <h2 className="text-lg font-bold text-slate-800 mb-2">Acceso restringido</h2>
        <p className="text-sm text-slate-500 mb-5">
          {esAdmin
            ? `Estás viendo el panel como ${rolActivo}. Vuelve a la vista Admin con el selector inferior del menú.`
            : 'Tu cuenta no tiene acceso a esta sección.'}
        </p>
        <Link
          to={rutaInicio(rolActivo)}
          className="inline-flex px-4 py-2 rounded-xl bg-marca hover:bg-marca-hover text-white text-sm font-semibold transition-colors"
        >
          Ir a mi inicio
        </Link>
      </div>
    );
  }

  return children;
};
