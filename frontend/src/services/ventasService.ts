import api from './api';
import { localStore } from './store';
import { Venta } from '../types';
import { fetchCollection, mutateOrLocal } from '../utils/http';
import { folioVenta, toNumber } from '../utils/format';

const normalizeVenta = (item: Venta): Venta => ({
  ...item,
  total: toNumber(item.total),
  folio: item.folio || folioVenta(item.id, item.fecha),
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
    const data = await fetchCollection<Venta>('/ventas', () => localStore.getVentas());
    const normalized = data.map(normalizeVenta);
    localStore.saveVentas(normalized);
    return normalized;
  },

  async getById(id: number): Promise<Venta | null> {
    try {
      const res = await api.get<Venta>(`/ventas/${id}`);
      return normalizeVenta(res.data);
    } catch {
      return localStore.getVentas().find((v) => v.id === id) || null;
    }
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
    venta_producto?: Venta['venta_producto'];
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

    return mutateOrLocal(
      async () => {
        const res = await api.post<Venta>('/ventas', payload);
        const created = normalizeVenta(res.data);
        localStore.saveVentas([created, ...localStore.getVentas().filter((v) => v.id !== created.id)]);
        return created;
      },
      () => {
        const current = localStore.getVentas();
        const clientes = localStore.getClientes();
        const empleados = localStore.getEmpleados();
        const newId = Math.max(0, ...current.map((v) => v.id)) + 1;
        const created: Venta = {
          id: newId,
          folio: folioVenta(newId, data.fecha),
          clientesId: data.clientesId,
          empleadoId: data.empleadoId,
          fecha: data.fecha || new Date().toISOString(),
          metodoPago: data.metodoPago,
          tipoVenta: data.tipoVenta,
          total: data.total,
          estado: data.estado,
          clientes: clientes.find((c) => c.id === data.clientesId),
          empleados: empleados.find((e) => e.id === data.empleadoId),
          venta_producto: data.venta_producto,
        };
        localStore.saveVentas([created, ...current]);
        return created;
      }
    );
  },

  async update(id: number, data: Partial<Venta>): Promise<Venta> {
    const payload = {
      ...data,
      estado: data.estado === 'completed' ? 'activa' : data.estado,
    };
    return mutateOrLocal(
      async () => {
        const res = await api.put<Venta>(`/ventas/${id}`, payload);
        const updated = normalizeVenta(res.data);
        localStore.saveVentas(localStore.getVentas().map((v) => (v.id === id ? updated : v)));
        return updated;
      },
      () => {
        const current = localStore.getVentas();
        const updatedList = current.map((v) =>
          v.id === id ? normalizeVenta({ ...v, ...data, id }) : v
        );
        localStore.saveVentas(updatedList);
        return updatedList.find((v) => v.id === id)!;
      }
    );
  },

  async delete(id: number): Promise<void> {
    await mutateOrLocal(
      async () => {
        await api.delete(`/ventas/${id}`);
        localStore.saveVentas(localStore.getVentas().filter((v) => v.id !== id));
        return true;
      },
      () => {
        localStore.saveVentas(localStore.getVentas().filter((v) => v.id !== id));
        return true;
      }
    );
  },
};
