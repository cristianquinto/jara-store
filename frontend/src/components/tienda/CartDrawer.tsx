import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatoPrecio } from '../../services/tiendaService';
import { ImagenProducto } from './ImagenProducto';

export const CartDrawer: React.FC = () => {
  const { items, abierto, cerrar, subtotal, totalItems, cambiarCantidad, quitar, vaciar } = useCart();
  const navigate = useNavigate();

  // Cerrar con Escape y bloquear el scroll de la página mientras está abierto
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cerrar();
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflowPrevio;
      window.removeEventListener('keydown', onKey);
    };
  }, [abierto, cerrar]);

  const cerrarPanel = cerrar;

  const irAlCheckout = () => {
    cerrar();
    navigate('/checkout');
  };

  return (
    <div className={`fixed inset-0 z-[400] overflow-hidden ${abierto ? '' : 'pointer-events-none'}`} inert={!abierto}>
      {/* Fondo oscuro */}
      <div
        onClick={cerrarPanel}
        className={`absolute inset-0 bg-scrim transition-opacity duration-300 ${abierto ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={`absolute right-0 top-0 h-full w-full max-w-md bg-paper flex flex-col transition-transform duration-300 ${
          abierto ? 'translate-x-0 shadow-overlay' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between px-6 h-20 border-b border-rule">
          <div>
            <h2 className="text-lg font-bold text-ink">Tu carrito</h2>
            <p className="text-xs text-muted">
              {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
            </p>
          </div>
          <button
            type="button"
            onClick={cerrarPanel}
            className="boton-icono"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <ShoppingBag className="w-8 h-8 text-muted mb-4" aria-hidden="true" />
            <p className="font-medium text-ink">Tu carrito está vacío</p>
            <p className="text-sm text-muted mt-1">Agrega prendas de la colección para empezar.</p>
            <a
              href="/#coleccion"
              onClick={cerrarPanel}
              className="boton mt-6"
            >
              Ver colección
            </a>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-rule">
              {items.map((item) => (
                <li key={item.clave} className="flex gap-4 py-4">
                  <ImagenProducto
                    src={item.imagen}
                    alt={item.nombre}
                    className="w-20 h-24 shrink-0 rounded-lg"
                    iconClassName="w-8 h-8"
                  />
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-ink leading-snug">{item.nombre}</p>
                      <button
                        type="button"
                        onClick={() => quitar(item.clave)}
                        className="boton-icono peligro -mt-1.5 -mr-2 shrink-0"
                        aria-label={`Quitar ${item.nombre}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-sm text-muted mt-1">{formatoPrecio.format(item.precio)} c/u</p>

                    <div className="mt-auto pt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-rule-2">
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(item.clave, item.cantidad - 1)}
                          className="w-9 h-9 flex items-center justify-center text-ink-2 hover:bg-paper-3 active:bg-rule rounded-l-lg transition-colors"
                          aria-label="Restar una unidad"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">{item.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(item.clave, item.cantidad + 1)}
                          disabled={item.cantidad >= item.stock}
                          className="w-9 h-9 flex items-center justify-center text-ink-2 hover:bg-paper-3 active:bg-rule rounded-r-lg transition-colors disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                          aria-label="Sumar una unidad"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-ink tabular-nums">
                        {formatoPrecio.format(item.precio * item.cantidad)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-rule px-6 py-5 space-y-4 bg-paper-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-2">Subtotal</span>
                <span className="text-xl font-bold text-ink tabular-nums">{formatoPrecio.format(subtotal)}</span>
              </div>
              <p className="text-xs text-muted">El envío se calcula al finalizar la compra.</p>

              <button
                type="button"
                onClick={irAlCheckout}
                className="boton w-full min-h-12 text-base"
              >
                Finalizar compra
              </button>
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={cerrarPanel} className="min-h-9 text-ink-2 hover:text-ink font-medium underline-offset-4 hover:underline">
                  Seguir comprando
                </button>
                <button type="button" onClick={vaciar} className="min-h-9 text-muted hover:text-error underline-offset-4 hover:underline">
                  Vaciar carrito
                </button>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
};
