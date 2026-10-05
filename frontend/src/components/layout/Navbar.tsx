import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  LogOut,
  ExternalLink,
  User,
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
            onClick={onMobileMenuToggle}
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
          className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#0D786A] transition-colors"
        >
          <span>Sitio Público</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {/* Notificaciones */}
        <button
          title="Notificaciones"
          className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
        </button>

        {/* Separador */}
        <div className="h-5 w-px bg-slate-200" />

        {/* Perfil & Rol Activo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-teal-50 text-[#0D786A] border border-teal-200 flex items-center justify-center font-bold text-xs">
            {usuario?.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-800 leading-tight">
              {usuario?.nombre || 'Usuario GesCom'}
            </span>
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#0D786A]" />
              {rolActivo}
            </span>
          </div>
        </div>

        {/* Botón Salir */}
        <button
          onClick={handleLogout}
          title="Cerrar Sesión"
          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
