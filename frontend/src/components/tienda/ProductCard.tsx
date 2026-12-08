import React, { useEffect, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { ImagenProducto } from './ImagenProducto';
import { useCart } from '../../context/CartContext';
import { formatoPrecio } from '../../services/tiendaService';
import type { ProductoTienda } from '../../types/tienda';

type Estado = 'normal' | 'agregado' | 'sin-stock';

export const ProductCard: React.FC<{ producto: ProductoTienda }> = ({ producto }) => {
  const { agregar } = useCart();
  const [estado, setEstado] = useState<Estado>('normal');
  const agotado = producto.stock <= 0;
  const pocasUnidades = !agotado && producto.stock <= 3;

  useEffect(() => {
    if (estado === 'normal') return;
    const t = window.setTimeout(() => setEstado('normal'), 1800);
    return () => window.clearTimeout(t);
  }, [estado]);

  const handleComprar = () => setEstado(agregar(producto) ? 'agregado' : 'sin-stock');

  const etiqueta = agotado ? 'Agotado' : pocasUnidades ? `¡Últimas ${producto.stock}!` : producto.etiqueta;

  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Imagen arriba */}
      <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
        <ImagenProducto
          src={producto.imagen}
          alt={producto.nombre}
          className="w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
        {etiqueta && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full backdrop-blur text-[11px] font-semibold shadow-sm ${
              agotado ? 'bg-slate-900/85 text-white' : pocasUnidades ? 'bg-amber-100/95 text-amber-800' : 'bg-white/90 text-slate-800'
            }`}
          >
            {etiqueta}
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        {/* Nombre debajo */}
        <span className="text-xs font-medium uppercase tracking-wider text-stone-400">{producto.categoria}</span>
        <h3 className="mt-1 text-base font-semibold text-slate-900 leading-snug">{producto.nombre}</h3>

        {/* Precio destacado */}
        <p className="mt-3 text-2xl font-extrabold text-slate-900 tracking-tight">{formatoPrecio.format(producto.precio)}</p>

        {/* Botón de comprar al final */}
        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={handleComprar}
            disabled={agotado}
            className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] disabled:bg-stone-300 disabled:shadow-none disabled:cursor-not-allowed ${
              estado === 'agregado'
                ? 'bg-emerald-600'
                : estado === 'sin-stock'
                  ? 'bg-amber-600'
                  : 'bg-[#0D786A] hover:bg-[#0a5f54] hover:shadow-md'
            }`}
          >
            {estado === 'agregado' ? (
              <>
                <Check className="w-4 h-4" />
                <span>Agregado al carrito</span>
              </>
            ) : estado === 'sin-stock' ? (
              <span>No hay más unidades</span>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>{agotado ? 'Agotado' : 'Comprar'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
