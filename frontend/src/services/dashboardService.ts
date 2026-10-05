import { ventasService } from './ventasService';
import { productosService } from './productosService';
import { empleadosService } from './empleadosService';
import { cobranzasService } from './cobranzasService';
import { contabilidadService } from './contabilidadService';
import {
  DashboardKPIs,
  MonthlyFinanceData,
  TopProductoItem,
  VentaReciente,
} from '../types';
import { folioVenta, fullName, toNumber } from '../utils/format';

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function isCurrentMonth(dateValue: string): boolean {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

export const dashboardService = {
  async getKPIs(): Promise<DashboardKPIs> {
    const [ventas, contabilidad, productos, empleados, cobranzas] = await Promise.all([
      ventasService.getAll(),
      contabilidadService.getAll(),
      productosService.getAll(),
      empleadosService.getAll(),
      cobranzasService.getAll(),
    ]);

    const ventasMes = ventas.filter((v) => isCurrentMonth(v.fecha) && v.estado !== 'anulada');
    const ventasDelMes = ventasMes.reduce((acc, v) => acc + toNumber(v.total), 0);

    const ingresosDelMes = contabilidad
      .filter((c) => c.tipo_movimiento.toLowerCase() === 'ingreso' && isCurrentMonth(c.fecha))
      .reduce((acc, c) => acc + toNumber(c.monto), 0);

    const egresosDelMes = contabilidad
      .filter((c) => c.tipo_movimiento.toLowerCase() === 'egreso' && isCurrentMonth(c.fecha))
      .reduce((acc, c) => acc + toNumber(c.monto), 0);

    const ingresos = ingresosDelMes || ventasDelMes;
    const gananciaNeta = ingresos - egresosDelMes;

    return {
      ventasDelMes,
      ventasTransacciones: ventasMes.length,
      ingresosDelMes: ingresos,
      egresosDelMes,
      gananciaNeta,
      totalProductos: productos.length,
      stockBajo: productos.filter((p) => toNumber(p.stock) <= 5).length,
      empleadosActivos: empleados.filter((e) => e.estado === 'activo').length,
      porCobrar: cobranzas
        .filter((c) => c.estado === 'activo' || c.estado === 'pendiente')
        .reduce((acc, c) => acc + toNumber(c.monto), 0),
    };
  },

  async getMonthlyChartData(): Promise<MonthlyFinanceData[]> {
    const [contabilidad, ventas] = await Promise.all([
      contabilidadService.getAll(),
      ventasService.getAll(),
    ]);

    const now = new Date();
    return Array.from({ length: 6 }).map((_, idx) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
      const mesCorto = MONTHS[date.getMonth()];
      const ingresosConta = contabilidad
        .filter((c) => {
          const d = new Date(c.fecha);
          return (
            c.tipo_movimiento.toLowerCase() === 'ingreso' &&
            d.getMonth() === date.getMonth() &&
            d.getFullYear() === date.getFullYear()
          );
        })
        .reduce((acc, c) => acc + toNumber(c.monto), 0);
      const ingresosVentas = ventas
        .filter((v) => {
          const d = new Date(v.fecha);
          return (
            v.estado !== 'anulada' &&
            d.getMonth() === date.getMonth() &&
            d.getFullYear() === date.getFullYear()
          );
        })
        .reduce((acc, v) => acc + toNumber(v.total), 0);
      const egresos = contabilidad
        .filter((c) => {
          const d = new Date(c.fecha);
          return (
            c.tipo_movimiento.toLowerCase() === 'egreso' &&
            d.getMonth() === date.getMonth() &&
            d.getFullYear() === date.getFullYear()
          );
        })
        .reduce((acc, c) => acc + toNumber(c.monto), 0);

      return {
        mes: mesCorto,
        mesCorto,
        ingresos: ingresosConta || ingresosVentas,
        egresos,
      };
    });
  },

  async getTopProductos(): Promise<TopProductoItem[]> {
    const ventas = await ventasService.getAll();
    const map = new Map<string, { unidades: number; total: number }>();

    for (const venta of ventas) {
      if (!venta.venta_producto?.length) continue;
      for (const item of venta.venta_producto) {
        const nombre = item.productos?.nombreProducto || `Producto #${item.productoId}`;
        const prev = map.get(nombre) || { unidades: 0, total: 0 };
        const qty = item.cantidad || 1;
        const sub =
          item.subtotal ||
          (item.precioUnitario ? item.precioUnitario * qty : toNumber(item.productos?.precio) * qty);
        map.set(nombre, { unidades: prev.unidades + qty, total: prev.total + sub });
      }
    }

    return Array.from(map.entries())
      .map(([nombre, stat]) => ({
        posicion: 0,
        nombre,
        unidades: stat.unidades,
        total: Number(stat.total.toFixed(2)),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
      .map((item, idx) => ({ ...item, posicion: idx + 1 }));
  },

  async getRecentSales(): Promise<VentaReciente[]> {
    const ventas = await ventasService.getAll();
    return ventas.slice(0, 6).map((v) => ({
      id: v.id,
      folio: v.folio || folioVenta(v.id, v.fecha),
      clienteNombre: fullName(v.clientes),
      fecha: v.fecha,
      total: toNumber(v.total),
      estado:
        v.estado === 'anulada'
          ? 'anulada'
          : v.estado === 'pendiente'
          ? 'pendiente'
          : 'completed',
    }));
  },
};
