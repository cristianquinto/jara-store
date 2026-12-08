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
    <article className="flex flex-col bg-paper rounded-xl border border-rule hover:border-rule-2 transition-colors overflow-hidden">
      {/* Imagen arriba */}
      <div className="relative aspect-[4/5] overflow-hidden bg-paper-3">
        <ImagenProducto
          src={producto.imagen}
          alt={producto.nombre}
          className="w-full h-full"
        />
        {etiqueta && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium ${
              agotado ? 'bg-scrim text-accent-ink' : pocasUnidades ? 'bg-warning-soft text-warning' : 'bg-paper text-ink'
            }`}
          >
            {etiqueta}
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        {/* Nombre debajo */}
        <h3 className="text-base font-medium text-ink leading-snug">{producto.nombre}</h3>
        <p className="mt-0.5 text-sm text-muted">{producto.categoria}</p>

        {/* Precio destacado */}
        <p className="num mt-3 text-2xl font-bold text-ink">{formatoPrecio.format(producto.precio)}</p>

        {/* Botón de comprar al final */}
        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={handleComprar}
            disabled={agotado}
            className={`boton w-full min-h-11 ${
              estado === 'agregado' ? 'bg-success hover:bg-success' : estado === 'sin-stock' ? 'bg-warning hover:bg-warning' : ''
            }`}
          >
            {estado === 'agregado' ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span role="status">Agregado al carrito</span>
              </>
            ) : estado === 'sin-stock' ? (
              <span>No hay más unidades</span>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>{agotado ? 'Agotado' : 'Comprar'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
