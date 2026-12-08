/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ItemCarrito, ProductoTienda } from '../types/tienda';

const STORAGE_KEY = 'carrito';

interface CartContextType {
  items: ItemCarrito[];
  totalItems: number;
  subtotal: number;
  abierto: boolean;
  abrir: () => void;
  cerrar: () => void;
  /** Agrega una unidad. Devuelve false si ya no hay stock disponible. */
  agregar: (producto: ProductoTienda) => boolean;
  cambiarCantidad: (clave: string, cantidad: number) => void;
  quitar: (clave: string) => void;
  vaciar: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function leerCarrito(): ItemCarrito[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export const claveProducto = (p: Pick<ProductoTienda, 'origen' | 'id'>) => `${p.origen}-${p.id}`;

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<ItemCarrito[]>(leerCarrito);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const agregar = useCallback(
    (producto: ProductoTienda) => {
      const clave = claveProducto(producto);
      const actual = items.find((i) => i.clave === clave);
      if ((actual?.cantidad ?? 0) >= producto.stock) return false;

      setItems((prev) => {
        const existe = prev.find((i) => i.clave === clave);
        if (existe) {
          return prev.map((i) =>
            i.clave === clave ? { ...i, cantidad: Math.min(i.cantidad + 1, producto.stock), stock: producto.stock } : i
          );
        }
        return [
          ...prev,
          {
            clave,
            productoId: producto.id,
            origen: producto.origen,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            stock: producto.stock,
            cantidad: 1,
          },
        ];
      });
      return true;
    },
    [items]
  );

  const cambiarCantidad = useCallback((clave: string, cantidad: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.clave === clave ? { ...i, cantidad: Math.max(0, Math.min(cantidad, i.stock)) } : i))
        .filter((i) => i.cantidad > 0)
    );
  }, []);

  const quitar = useCallback((clave: string) => {
    setItems((prev) => prev.filter((i) => i.clave !== clave));
  }, []);

  const value = useMemo<CartContextType>(
    () => ({
      items,
      totalItems: items.reduce((acc, i) => acc + i.cantidad, 0),
      subtotal: items.reduce((acc, i) => acc + i.cantidad * i.precio, 0),
      abierto,
      abrir: () => setAbierto(true),
      cerrar: () => setAbierto(false),
      agregar,
      cambiarCantidad,
      quitar,
      vaciar: () => setItems([]),
    }),
    [items, abierto, agregar, cambiarCantidad, quitar]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart debe usarse dentro de un CartProvider');
  return context;
};
