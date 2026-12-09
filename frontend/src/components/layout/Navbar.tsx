import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ExternalLink, Menu } from 'lucide-react';
import { useAuth } from '../../context/authContext';
import { Logo } from '../marca/Logo';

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
    <header className="h-14 bg-paper border-b border-rule sticky top-0 z-[300] px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 min-w-0">
        {onMobileMenuToggle && (
          <button type="button" onClick={onMobileMenuToggle} aria-label="Abrir menú" className="boton-icono lg:hidden">
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        {/* En pantallas pequeñas el menú lateral está oculto: la marca va aquí */}
        <Logo variante="oscuro" className="w-8 h-8 lg:hidden" />
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Enlace rápido a la tienda pública */}
        <Link
          to="/"
          className="hidden md:inline-flex items-center gap-1.5 min-h-9 px-2 rounded-lg text-sm text-ink-2 hover:text-ink hover:bg-paper-2 transition-colors"
        >
          <span>Ir a la tienda</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>

        <div className="hidden md:block h-5 w-px bg-rule" aria-hidden="true" />

        {/* Perfil y rol con el que se está viendo el panel */}
        <Link
          to="/mi-cuenta/perfil"
          aria-label={`Mi perfil: ${usuario?.nombre || 'Usuario'}, ${rolActivo}`}
          className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 hover:bg-paper-2 transition-colors"
        >
          <span
            className="w-8 h-8 rounded-full bg-paper-3 text-ink border border-rule flex items-center justify-center font-bold text-xs"
            aria-hidden="true"
          >
            {usuario?.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U'}
          </span>
          <span className="hidden md:flex flex-col text-left">
            <span className="text-sm font-medium text-ink leading-tight">{usuario?.nombre || 'Usuario'}</span>
            <span className="text-xs text-muted leading-tight">{rolActivo}</span>
          </span>
        </Link>

        <button type="button" onClick={handleLogout} title="Cerrar sesión" aria-label="Cerrar sesión" className="boton-icono peligro">
          <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
