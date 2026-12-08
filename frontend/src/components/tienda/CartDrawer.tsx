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
    <div className={`fixed inset-0 z-50 ${abierto ? '' : 'pointer-events-none'}`} inert={!abierto}>
      {/* Fondo oscuro */}
      <div
        onClick={cerrarPanel}
        className={`absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-300 ${abierto ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={`absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col transition-transform duration-300 ${
          abierto ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between px-6 h-20 border-b border-stone-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Tu carrito</h2>
            <p className="text-xs text-slate-500">
              {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
            </p>
          </div>
          <button
            type="button"
            onClick={cerrarPanel}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-stone-100 hover:text-slate-900 transition-colors"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-teal-50 text-[#0D786A] flex items-center justify-center mb-4">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <p className="font-semibold text-slate-900">Tu carrito está vacío</p>
            <p className="text-sm text-slate-500 mt-1">Agrega prendas de la colección para empezar.</p>
            <a
              href="/#coleccion"
              onClick={cerrarPanel}
              className="mt-6 inline-flex px-6 py-3 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] text-white text-sm font-semibold transition-colors"
            >
              Ver colección
            </a>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-stone-100">
              {items.map((item) => (
                <li key={item.clave} className="flex gap-4 py-4">
                  <ImagenProducto
                    src={item.imagen}
                    alt={item.nombre}
                    className="w-20 h-24 shrink-0 rounded-xl"
                    iconClassName="w-8 h-8"
                  />
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 leading-snug">{item.nombre}</p>
                      <button
                        type="button"
                        onClick={() => quitar(item.clave)}
                        className="text-slate-400 hover:text-red-600 transition-colors"
                        aria-label={`Quitar ${item.nombre}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{formatoPrecio.format(item.precio)} c/u</p>

                    <div className="mt-auto pt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-stone-200">
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(item.clave, item.cantidad - 1)}
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-stone-100 rounded-l-lg"
                          aria-label="Restar una unidad"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold tabular-nums">{item.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(item.clave, item.cantidad + 1)}
                          disabled={item.cantidad >= item.stock}
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-stone-100 rounded-r-lg disabled:opacity-40 disabled:hover:bg-transparent"
                          aria-label="Sumar una unidad"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatoPrecio.format(item.precio * item.cantidad)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-stone-100 px-6 py-5 space-y-4 bg-stone-50/60">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Subtotal</span>
                <span className="text-xl font-extrabold text-slate-900 tabular-nums">{formatoPrecio.format(subtotal)}</span>
              </div>
              <p className="text-xs text-slate-500">El envío se calcula al finalizar la compra.</p>

              <button
                type="button"
                onClick={irAlCheckout}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] text-white font-semibold shadow-sm hover:shadow-md transition-all"
              >
                Finalizar compra
              </button>
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={cerrarPanel} className="text-slate-600 hover:text-slate-900 font-medium">
                  Seguir comprando
                </button>
                <button type="button" onClick={vaciar} className="text-slate-400 hover:text-red-600">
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
