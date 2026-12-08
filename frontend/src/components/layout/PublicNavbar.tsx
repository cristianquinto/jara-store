import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, UserRound } from 'lucide-react';
import { useAuth } from '../../context/authContext';
import { rutaInicio } from '../../utils/roles';
import { useCart } from '../../context/CartContext';
import { CartDrawer } from '../tienda/CartDrawer';
import { Logo, NOMBRE_MARCA } from '../marca/Logo';

const enlaceCls = 'text-inverse-muted hover:text-inverse-ink transition-colors whitespace-nowrap';

export const PublicNavbar: React.FC = () => {
  const { isAuthenticated, rolActivo } = useAuth();
  const { totalItems, abrir } = useCart();

  return (
    <>
      <header className="sticky top-0 z-[300] bg-inverse border-b border-inverse-rule text-inverse-ink">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3" aria-label={`${NOMBRE_MARCA}, inicio`}>
            <Logo variante="claro" className="w-14 h-14" />
            <span className="hidden sm:block font-bold text-lg leading-none whitespace-nowrap">{NOMBRE_MARCA}</span>
          </Link>

          <nav aria-label="Principal" className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium">
            <Link to="/" className={enlaceCls}>
              Inicio
            </Link>
            <a href="/#coleccion" className={enlaceCls}>
              Colección
            </a>
            <Link to="/como-comprar" className={enlaceCls}>
              Cómo comprar
            </Link>
            <Link to="/contacto" className={enlaceCls}>
              Contacto
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={abrir}
              className="relative w-11 h-11 rounded-full flex items-center justify-center text-accent-ink hover:bg-inverse-2 transition-colors"
              aria-label={`Abrir carrito (${totalItems} productos)`}
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-paper text-ink text-xs font-bold flex items-center justify-center tabular-nums ring-2 ring-inverse">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>
            <Link
              to={isAuthenticated ? rutaInicio(rolActivo) : '/login'}
              className="w-11 h-11 rounded-full flex items-center justify-center text-accent-ink hover:bg-inverse-2 transition-colors"
              aria-label={isAuthenticated ? 'Mi cuenta' : 'Iniciar sesión'}
              title={isAuthenticated ? 'Mi cuenta' : 'Iniciar sesión'}
            >
              <UserRound className="w-5 h-5" aria-hidden="true" />
            </Link>
            {isAuthenticated && rolActivo !== 'Cliente' ? (
              <Link
                to={rutaInicio(rolActivo)}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-paper hover:bg-paper-3 text-ink text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>Ir al panel</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <a
                href="/#coleccion"
                className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-paper hover:bg-paper-3 text-ink text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>Ver colección</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </header>
      <CartDrawer />
    </>
  );
};
