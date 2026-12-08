import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/authContext';
import { useCart } from '../../context/CartContext';
import { CartDrawer } from '../tienda/CartDrawer';

export const PublicNavbar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { totalItems, abrir } = useCart();

  return (
    <>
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
              Moda y estilo
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-[#0D786A] transition-colors">
            Inicio
          </Link>
          <a href="/#coleccion" className="hover:text-[#0D786A] transition-colors">
            Colección
          </a>
          <Link to="/como-comprar" className="hover:text-[#0D786A] transition-colors">
            Cómo comprar
          </Link>
          <Link to="/contacto" className="hover:text-[#0D786A] transition-colors">
            Contacto
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={abrir}
            className="relative w-11 h-11 rounded-xl flex items-center justify-center text-slate-700 hover:bg-stone-100 hover:text-[#0D786A] transition-colors"
            aria-label={`Abrir carrito (${totalItems} productos)`}
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-[#0D786A] text-white text-[11px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </button>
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
                href="/#coleccion"
                className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] text-white text-sm font-semibold transition-all shadow-xs hover:shadow-md"
              >
                <span>Ver colección</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </>
          )}
        </div>
      </div>
    </header>
    <CartDrawer />
    </>
  );
};
