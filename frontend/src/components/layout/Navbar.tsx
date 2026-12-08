import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  ExternalLink,
  Shield,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../context/authContext';

interface NavbarProps {
  onMobileMenuToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMobileMenuToggle }) => {
  const { usuario, rolActivo, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-100 sticky top-0 z-30 px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {onMobileMenuToggle && (
          <button
            type="button"
            onClick={onMobileMenuToggle}
            aria-label="Abrir menú"
            className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">Espacio de Trabajo:</span>
          <span className="bg-slate-100 px-2 py-0.5 rounded-md text-slate-600 font-mono">
            Producción
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Enlace rápido a Landing Page pública */}
        <Link
          to="/"
          className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-marca transition-colors"
        >
          <span>Sitio Público</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {/* Separador */}
        <div className="h-5 w-px bg-slate-200" />

        {/* Perfil & Rol Activo */}
        <Link to="/mi-cuenta/perfil" title="Mi perfil" className="flex items-center gap-3 rounded-xl px-1.5 py-1 hover:bg-slate-50 transition-colors">
          <div className="w-8 h-8 rounded-full bg-neutral-100 text-marca border border-neutral-300 flex items-center justify-center font-bold text-xs">
            {usuario?.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-800 leading-tight">
              {usuario?.nombre || 'Usuario'}
            </span>
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Shield className="w-3 h-3 text-marca" />
              {rolActivo}
            </span>
          </div>
        </Link>

        {/* Botón Salir */}
        <button
          type="button"
          onClick={handleLogout}
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
