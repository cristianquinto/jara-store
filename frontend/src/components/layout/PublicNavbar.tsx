import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/authContext';

export const PublicNavbar: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0D786A] flex items-center justify-center shadow-xs">
            <BookOpen className="w-5 h-5 text-white stroke-[2.2]" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 text-lg leading-tight tracking-tight">
              GesCom
            </span>
            <span className="text-[11px] font-normal text-slate-400 leading-tight">
              Sistema de Gestión
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-[#0D786A] transition-colors">
            Inicio
          </Link>
          <a href="#modulos" className="hover:text-[#0D786A] transition-colors">
            Módulos
          </a>
          <Link to="/planes" className="hover:text-[#0D786A] transition-colors">
            Planes
          </Link>
          <Link to="/contacto" className="hover:text-[#0D786A] transition-colors">
            Contacto
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] text-white text-sm font-semibold transition-all shadow-xs hover:shadow-md"
            >
              <span>Ir al Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-[#0D786A] transition-colors"
              >
                Iniciar Sesión
              </Link>
              <a
                href="/#modulos"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] text-white text-sm font-semibold transition-all shadow-xs hover:shadow-md"
              >
                <span>Explorar Sistema</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
