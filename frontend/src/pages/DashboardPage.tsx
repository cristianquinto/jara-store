import React, { useEffect, useState } from 'react';
import {
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  AlertTriangle,
  Users,
  Clock,
  RotateCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { dashboardService } from '../services/dashboardService';
import {
  DashboardKPIs,
  MonthlyFinanceData,
  TopProductoItem,
  VentaReciente,
} from '../types';
import { COLOR_SERIE } from '../config/coloresGraficos';
import { Badge } from '../components/ui/Badge';
import { money, formatDate } from '../utils/format';

export const DashboardPage: React.FC = () => {
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);
  const [chartData, setChartData] = useState<MonthlyFinanceData[]>([]);
  const [topProductos, setTopProductos] = useState<TopProductoItem[]>([]);
  const [ventasRecientes, setVentasRecientes] = useState<VentaReciente[]>([]);
  const [loading, setLoading] = useState(true);

  // loadData() pide una recarga; el efecto hace la consulta y descarta respuestas viejas.
  const [recarga, setRecarga] = useState(0);
  const loadData = () => {
    setLoading(true);
    setRecarga((n) => n + 1);
  };

  useEffect(() => {
    let vigente = true;
    const cargar = async () => {
      try {
        const [kpisData, chart, top, recent] = await Promise.all([
          dashboardService.getKPIs(),
          dashboardService.getMonthlyChartData(),
          dashboardService.getTopProductos(),
          dashboardService.getRecentSales(),
        ]);
        if (!vigente) return;

        setKpis(kpisData);
        setChartData(chart);
        setTopProductos(top);
        setVentasRecientes(recent);
      } catch (e) {
        console.error('Error cargando métricas de dashboard:', e);
      } finally {
        if (vigente) setLoading(false);
      }
    };
    cargar();
    return () => {
      vigente = false;
    };
  }, [recarga]);

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Resumen general del negocio</p>
        </div>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs self-start sm:self-auto cursor-pointer"
        >
          <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-marca' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Row 1: Primary 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Ventas del Mes */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-slate-500">Ventas del Mes</span>
            <div className="w-10 h-10 rounded-xl bg-neutral-100/80 text-marca flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 stroke-[1.8]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">
              ${kpis ? kpis.ventasDelMes.toFixed(2) : '0.00'}
            </span>
            <p className="text-xs text-slate-400 mt-0.5">
              {kpis ? `${kpis.ventasTransacciones} transacciones` : '0 transacciones'}
            </p>
          </div>
        </div>

        {/* Ingresos del Mes */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-slate-500">Ingresos del Mes</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 stroke-[1.8]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">
              ${kpis ? kpis.ingresosDelMes.toFixed(2) : '0.00'}
            </span>
            <p className="text-xs text-slate-400 mt-0.5">Entradas</p>
          </div>
        </div>

        {/* Egresos del Mes */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-slate-500">Egresos del Mes</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 stroke-[1.8]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">
              ${kpis ? kpis.egresosDelMes.toFixed(2) : '0.00'}
            </span>
            <p className="text-xs text-slate-400 mt-0.5">Salidas</p>
          </div>
        </div>

        {/* Ganancia Neta */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-slate-500">Ganancia Neta</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5 stroke-[1.8]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">
              ${kpis ? kpis.gananciaNeta.toFixed(2) : '0.00'}
            </span>
            <p className="text-xs text-slate-400 mt-0.5">Utilidad</p>
          </div>
        </div>
      </div>

      {/* Row 2: Secondary Metrics (4 smaller cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Productos */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-md transition-shadow">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Productos</span>
            <span className="text-xl font-bold text-slate-900 block leading-tight">
              {kpis ? kpis.totalProductos : 0}
            </span>
          </div>
        </div>

        {/* Stock Bajo */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-md transition-shadow">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Stock Bajo</span>
            <span className="text-xl font-bold text-slate-900 block leading-tight">
              {kpis ? kpis.stockBajo : 0}
            </span>
          </div>
        </div>

        {/* Empleados Activos */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-md transition-shadow">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Empleados Activos</span>
            <span className="text-xl font-bold text-slate-900 block leading-tight">
              {kpis ? kpis.empleadosActivos : 0}
            </span>
          </div>
        </div>

        {/* Por Cobrar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-md transition-shadow">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Por Cobrar</span>
            <span className="text-xl font-bold text-slate-900 block leading-tight">
              ${kpis ? kpis.porCobrar.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>
      </div>

      {/* Row 3: Chart & Top Productos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="font-bold text-slate-800 text-base">
              Ingresos vs Egresos (6 meses)
            </h3>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ingresosGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLOR_SERIE.ingresos} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={COLOR_SERIE.ingresos} stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="egresosGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLOR_SERIE.egresos} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={COLOR_SERIE.egresos} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="mesCorto"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  domain={[0, 'auto']}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white text-xs p-2.5 rounded-xl shadow-lg border border-slate-800 space-y-1">
                          <p className="font-semibold text-slate-300">{label}</p>
                          <p className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLOR_SERIE.ingresos }} />
                            Ingresos: ${Number(payload[0]?.value || 0).toFixed(2)}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLOR_SERIE.egresos }} />
                            Egresos: ${Number(payload[1]?.value || 0).toFixed(2)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="ingresos"
                  stroke={COLOR_SERIE.ingresos}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#ingresosGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="egresos"
                  stroke={COLOR_SERIE.egresos}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#egresosGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Chart Legend */}
          <div className="flex items-center gap-6 mt-4 pt-3 border-t border-slate-50 text-xs font-medium">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLOR_SERIE.ingresos }} />
              <span className="text-slate-600">Ingresos</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLOR_SERIE.egresos }} />
              <span className="text-slate-600">Egresos</span>
            </div>
          </div>
        </div>

        {/* Right Top Productos (1 col) */}
        <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-base mb-4">Top Productos</h3>
            <div className="space-y-3">
              {topProductos.length === 0 && (
                <p className="text-xs text-slate-400 py-6 text-center">Aún no hay productos vendidos</p>
              )}
              {topProductos.map((item) => (
                <div
                  key={item.posicion}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-neutral-100 text-marca text-xs font-bold flex items-center justify-center shrink-0">
                      {item.posicion}
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 leading-tight">
                        {item.nombre}
                      </h4>
                      <span className="text-xs text-slate-400">
                        {item.unidades} unidades
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-800">
                    ${item.total.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <span className="text-xs text-slate-400">
              Cálculo basado en historial de ventas registradas
            </span>
          </div>
        </div>
      </div>

      {/* Row 4: Ventas Recientes */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-xs overflow-hidden">
        <h3 className="font-bold text-slate-800 text-base mb-4">Ventas Recientes</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] font-semibold uppercase text-slate-400 border-b border-slate-100">
              <tr>
                <th className="pb-3 px-3 font-semibold">FOLIO</th>
                <th className="pb-3 px-3 font-semibold">CLIENTE</th>
                <th className="pb-3 px-3 font-semibold">FECHA</th>
                <th className="pb-3 px-3 font-semibold text-right">TOTAL</th>
                <th className="pb-3 px-3 font-semibold text-right">ESTADO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-slate-700">
              {ventasRecientes.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-4 px-3 font-medium text-slate-800">{v.folio}</td>
                  <td className="py-4 px-3 text-slate-500">{v.clienteNombre}</td>
                  <td className="py-4 px-3 text-slate-500">{formatDate(v.fecha)}</td>
                  <td className="py-4 px-3 font-medium text-slate-800 text-right">
                    {money(v.total)}
                  </td>
                  <td className="py-4 px-3 text-right">
                    <Badge status={v.estado} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
