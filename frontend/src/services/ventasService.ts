import api from './api';
import { Empleado, Venta } from '../types';

// Vendedor para el formulario de ventas: solo datos públicos del empleado (sin salario ni contacto).
export type Vendedor = Pick<Empleado, 'id' | 'nombres' | 'apellidos' | 'cargo'>;
import { folioVenta, toNumber } from '../utils/format';

const normalizeVenta = (item: Venta): Venta => ({
  ...item,
  total: toNumber(item.total),
  folio: item.folio || folioVenta(item.id),
  venta_producto: item.venta_producto?.map((vp) => {
    const qty = toNumber(vp.cantidad, 1);
    const unit = toNumber(vp.precioUnitario ?? vp.precio_unitario ?? vp.productos?.precio);
    return {
      ...vp,
      cantidad: qty,
      precioUnitario: unit,
      subtotal: toNumber(vp.subtotal, unit * qty),
    };
  }),
});

export const ventasService = {
  async getAll(): Promise<Venta[]> {
    const res = await api.get<Venta[]>('/ventas');
    return Array.isArray(res.data) ? res.data.map(normalizeVenta) : [];
  },

  async vendedores(): Promise<Vendedor[]> {
    const res = await api.get<Vendedor[]>('/ventas/vendedores');
    return res.data;
  },

  async getById(id: number): Promise<Venta> {
    const res = await api.get<Venta>(`/ventas/${id}`);
    return normalizeVenta(res.data);
  },

  async create(data: {
    clientesId: number;
    empleadoId: number;
    fecha?: string;
    metodoPago: string;
    tipoVenta: string;
    total: number;
    estado: string;
    productos: { productoId: number; cantidad: number }[];
  }): Promise<Venta> {
    const payload = {
      clientesId: data.clientesId,
      empleadoId: data.empleadoId,
      fecha: data.fecha,
      metodoPago: data.metodoPago,
      tipoVenta: data.tipoVenta,
      total: data.total,
      estado: data.estado === 'completed' ? 'activa' : data.estado,
      productos: data.productos,
    };
    const res = await api.post<Venta>('/ventas', payload);
    return normalizeVenta(res.data);
  },

  async update(id: number, data: Partial<Venta>): Promise<Venta> {
    const payload = {
      ...data,
      estado: data.estado === 'completed' ? 'activa' : data.estado,
    };
    const res = await api.put<Venta>(`/ventas/${id}`, payload);
    return normalizeVenta(res.data);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/ventas/${id}`);
  },
};
