import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
  rolesPermitidos?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  rolesPermitidos,
}) => {
  const { isAuthenticated, cargando, rolActivo, esAdmin } = useAuth();

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-[#0D786A] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-500">Cargando GesCom...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && rolesPermitidos.length > 0) {
    const hasRole = rolesPermitidos.some(
      (r) => r.toLowerCase() === rolActivo.toLowerCase()
    );
    if (!hasRole && rolActivo !== 'Admin') {
      return (
        <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-xs text-center max-w-md mx-auto my-12">
          <h2 className="text-lg font-bold text-slate-800 mb-2">Acceso Restringido</h2>
          <p className="text-sm text-slate-500 mb-4">
            Este módulo requiere permisos de <strong>{rolesPermitidos.join(', ')}</strong>.
            {esAdmin
              ? 'Estás viendo el panel como Cliente. Vuelve a la vista Admin con el selector inferior del menú.'
              : 'Tu cuenta no tiene acceso a este módulo. Si lo necesitas, pídeselo a un administrador.'}
          </p>
        </div>
      );
    }
  }

  return children;
};