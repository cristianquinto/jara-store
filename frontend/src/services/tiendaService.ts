import api from './api';
import { toNumber } from '../utils/format';
import { productosDemo } from '../data/productosDemo';
import type { PedidoTiendaPayload, PedidoTiendaRespuesta, ProductoTienda } from '../types/tienda';

interface ProductoTiendaApi {
  id: number;
  nombreProducto: string;
  descripcion?: string | null;
  precio: number | string;
  stock: number | string;
  imagenUrl?: string | null;
  categorias?: { id: number; nombre: string } | null;
}

export interface CatalogoTienda {
  productos: ProductoTienda[];
  /** true si se muestran productos de muestra porque el backend no respondió o no tiene productos. */
  esDemo: boolean;
}

export const formatoPrecio = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export const tiendaService = {
  async getCatalogo(): Promise<CatalogoTienda> {
    try {
      const res = await api.get<ProductoTiendaApi[]>('/tienda/productos');
      const productos = (Array.isArray(res.data) ? res.data : []).map<ProductoTienda>((p) => ({
        id: p.id,
        nombre: p.nombreProducto,
        descripcion: p.descripcion,
        categoria: p.categorias?.nombre || 'General',
        precio: toNumber(p.precio),
        stock: toNumber(p.stock),
        imagen: p.imagenUrl?.trim() || null,
        origen: 'api',
      }));
      if (productos.length > 0) return { productos, esDemo: false };
    } catch (error) {
      console.warn('No se pudo cargar el catálogo de la tienda, usando productos de muestra.', error);
    }
    return { productos: productosDemo, esDemo: true };
  },

  async crearPedido(payload: PedidoTiendaPayload): Promise<PedidoTiendaRespuesta> {
    const res = await api.post<PedidoTiendaRespuesta>('/tienda/pedidos', payload);
    return { ...res.data, total: toNumber(res.data.total) };
  },
};
