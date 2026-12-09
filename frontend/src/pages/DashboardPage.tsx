import React, { useEffect, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { dashboardService } from '../services/dashboardService';
import {
  DashboardKPIs,
  MonthlyFinanceData,
  TopProductoItem,
  VentaReciente,
} from '../types';
import { colorSerie, colorReticula, colorEje } from '../config/coloresGraficos';
import { Cifras } from '../components/ui/Cifras';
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

  const serie = colorSerie();
  const sinDatos = !loading && chartData.every((m) => !m.ingresos && !m.egresos);

  return (
    <div className="space-y-10 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
          <p className="text-sm text-muted mt-1">Resumen general del negocio</p>
        </div>
        <button type="button" onClick={loadData} disabled={loading} className="boton-sec self-start sm:self-auto">
          <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{loading ? 'Actualizando…' : 'Actualizar'}</span>
        </button>
      </div>

      {/* Cifras del mes y del negocio */}
      <div className="space-y-6">
        <Cifras
          cifras={[
            {
              etiqueta: 'Ventas del mes',
              valor: money(kpis?.ventasDelMes ?? 0),
              detalle: `${kpis?.ventasTransacciones ?? 0} ${kpis?.ventasTransacciones === 1 ? 'transacción' : 'transacciones'}`,
            },
            { etiqueta: 'Ingresos del mes', valor: money(kpis?.ingresosDelMes ?? 0), detalle: 'Entradas' },
            { etiqueta: 'Egresos del mes', valor: money(kpis?.egresosDelMes ?? 0), detalle: 'Salidas' },
            {
              etiqueta: 'Ganancia neta',
              valor: money(kpis?.gananciaNeta ?? 0),
              detalle: 'Utilidad',
              tono: (kpis?.gananciaNeta ?? 0) < 0 ? 'error' : 'normal',
            },
          ]}
        />
        <Cifras
          tamano="normal"
          cifras={[
            { etiqueta: 'Productos', valor: kpis?.totalProductos ?? 0 },
            {
              etiqueta: 'Stock bajo',
              valor: kpis?.stockBajo ?? 0,
              tono: (kpis?.stockBajo ?? 0) > 0 ? 'error' : 'normal',
            },
            { etiqueta: 'Empleados activos', valor: kpis?.empleadosActivos ?? 0 },
            { etiqueta: 'Por cobrar', valor: money(kpis?.porCobrar ?? 0) },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-10 gap-y-10">
        {/* Ingresos y egresos de los últimos seis meses */}
        <section className="lg:col-span-2 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-ink">
            <h2 className="text-lg font-bold text-ink">Ingresos vs egresos (6 meses)</h2>
            <ul className="flex items-center gap-5 text-sm text-ink-2" aria-label="Leyenda">
              <li className="flex items-center gap-2">
                <span className="w-4 h-0.5" style={{ backgroundColor: serie.ingresos }} aria-hidden="true" />
                Ingresos
              </li>
              <li className="flex items-center gap-2">
                <span className="w-4 h-0.5" style={{ backgroundColor: serie.egresos }} aria-hidden="true" />
                Egresos
              </li>
            </ul>
          </div>

          {sinDatos ? (
            <p className="py-10 text-sm text-muted text-center">
              Todavía no hay ingresos ni egresos registrados en estos meses.
            </p>
          ) : (
            <div className="w-full h-64 pt-4" role="img" aria-label="Gráfico de ingresos y egresos por mes">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={colorReticula()} />
                  <XAxis dataKey="mesCorto" axisLine={false} tickLine={false} tick={{ fill: colorEje(), fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={56}
                    tick={{ fill: colorEje(), fontSize: 12 }}
                    domain={[0, 'auto']}
                  />
                  <Tooltip
                    cursor={{ stroke: colorReticula() }}
                    content={({ active, payload, label }) =>
                      active && payload && payload.length ? (
                        <div className="bg-paper text-ink text-xs p-3 rounded-lg border border-rule shadow-overlay space-y-1">
                          <p className="font-medium">{label}</p>
                          <p className="num">Ingresos: {money(payload[0]?.value)}</p>
                          <p className="num">Egresos: {money(payload[1]?.value)}</p>
                        </div>
                      ) : null
                    }
                  />
                  <Line type="monotone" dataKey="ingresos" name="Ingresos" stroke={serie.ingresos} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                  <Line type="monotone" dataKey="egresos" name="Egresos" stroke={serie.egresos} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Productos más vendidos */}
        <section className="min-w-0">
          <div className="pb-3 border-b border-ink">
            <h2 className="text-lg font-bold text-ink">Top productos</h2>
          </div>
          {topProductos.length === 0 ? (
            <p className="py-10 text-sm text-muted text-center">Aún no hay productos vendidos.</p>
          ) : (
            <ol>
              {topProductos.map((item) => (
                <li key={item.posicion} className="flex items-center justify-between gap-3 py-3 border-b border-rule">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="num w-5 text-sm font-bold text-muted shrink-0">{item.posicion}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{item.nombre}</p>
                      <p className="num text-xs text-muted">{item.unidades} unidades</p>
                    </div>
                  </div>
                  <span className="num text-sm font-bold text-ink">{money(item.total)}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="pt-3 text-xs text-muted">Cálculo basado en el historial de ventas registradas.</p>
        </section>
      </div>

      {/* Ventas recientes */}
      <section className="min-w-0">
        <div className="pb-3 border-b border-ink">
          <h2 className="text-lg font-bold text-ink">Ventas recientes</h2>
        </div>
        {ventasRecientes.length === 0 ? (
          <p className="py-10 text-sm text-muted text-center">Todavía no hay ventas registradas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-rule">
                <tr className="text-xs text-muted">
                  <th scope="col" className="py-3 pr-4 font-medium">Folio</th>
                  <th scope="col" className="py-3 px-4 font-medium">Cliente</th>
                  <th scope="col" className="py-3 px-4 font-medium max-sm:hidden">Fecha</th>
                  <th scope="col" className="py-3 px-4 font-medium text-right">Total</th>
                  <th scope="col" className="py-3 pl-4 font-medium text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="text-ink-2">
                {ventasRecientes.map((v) => (
                  <tr key={v.id} className="border-b border-rule">
                    <td className="py-3 pr-4 font-medium text-ink whitespace-nowrap">{v.folio}</td>
                    <td className="py-3 px-4">{v.clienteNombre}</td>
                    <td className="py-3 px-4 max-sm:hidden whitespace-nowrap">{formatDate(v.fecha)}</td>
                    <td className="num py-3 px-4 font-medium text-ink text-right whitespace-nowrap">{money(v.total)}</td>
                    <td className="py-3 pl-4 text-right">
                      <Badge status={v.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
