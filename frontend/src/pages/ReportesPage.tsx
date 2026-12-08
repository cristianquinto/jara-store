import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Download, CheckCircle } from 'lucide-react';
import { ventasService } from '../services/ventasService';
import { contabilidadService } from '../services/contabilidadService';
import { Alert } from '../components/ui/Alert';
import { apiMessage } from '../utils/http';
import { money, toNumber } from '../utils/format';
import type { Contabilidad, Venta } from '../types';
import { COLOR_METODO_PAGO, COLOR_SERIE, COLOR_SIN_CATEGORIA } from '../config/coloresGraficos';

type Periodo = '30d' | '90d' | 'ano' | '12m';

const PERIODOS: { valor: Periodo; etiqueta: string }[] = [
  { valor: '30d', etiqueta: 'Últimos 30 días' },
  { valor: '90d', etiqueta: 'Últimos 90 días' },
  { valor: 'ano', etiqueta: 'Año en curso' },
  { valor: '12m', etiqueta: 'Últimos 12 meses' },
];

const METODOS: Record<string, { nombre: string; color: string }> = {
  efectivo: { nombre: 'Efectivo', color: COLOR_METODO_PAGO.efectivo },
  transferencia: { nombre: 'Transferencia', color: COLOR_METODO_PAGO.transferencia },
  tarjeta: { nombre: 'Tarjeta', color: COLOR_METODO_PAGO.tarjeta },
  credito: { nombre: 'Crédito', color: COLOR_METODO_PAGO.credito },
};

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function inicioDelPeriodo(periodo: Periodo, hoy: Date): Date {
  const d = new Date(hoy);
  if (periodo === '30d') d.setDate(d.getDate() - 30);
  else if (periodo === '90d') d.setDate(d.getDate() - 90);
  else if (periodo === 'ano') return new Date(hoy.getFullYear(), 0, 1);
  else d.setMonth(d.getMonth() - 12);
  return d;
}

const dentroDe = (fecha: string, desde: Date) => {
  const d = new Date(fecha);
  return !Number.isNaN(d.getTime()) && d >= desde;
};

// CSV con ";" y BOM para que Excel en español lo abra con columnas y tildes correctas.
function descargarCsv(nombre: string, filas: (string | number)[][]) {
  const celda = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const contenido = '﻿' + filas.map((f) => f.map(celda).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([contenido], { type: 'text/csv;charset=utf-8' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
}

export const ReportesPage: React.FC = () => {
  const [periodo, setPeriodo] = useState<Periodo>('30d');
  const [exportado, setExportado] = useState(false);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [movimientos, setMovimientos] = useState<Contabilidad[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // La fecha de referencia se fija al cargar (no en cada render) para que los cálculos sean estables.
  const [hoy, setHoy] = useState<Date | null>(null);

  useEffect(() => {
    let vigente = true;
    const cargar = async () => {
      try {
        const [v, c] = await Promise.all([ventasService.getAll(), contabilidadService.getAll()]);
        if (!vigente) return;
        setVentas(v);
        setMovimientos(c);
        setHoy(new Date());
      } catch (e) {
        if (vigente) setError(apiMessage(e, 'No se pudieron cargar los datos del reporte'));
      } finally {
        if (vigente) setCargando(false);
      }
    };
    cargar();
    return () => {
      vigente = false;
    };
  }, []);

  const reporte = useMemo(() => {
    if (!hoy) return null;
    const desde = inicioDelPeriodo(periodo, hoy);
    const ventasPeriodo = ventas.filter((v) => dentroDe(v.fecha, desde));
    const validas = ventasPeriodo.filter((v) => v.estado !== 'anulada');
    const totalVentas = validas.reduce((acc, v) => acc + toNumber(v.total), 0);

    const movsPeriodo = movimientos.filter((m) => dentroDe(m.fecha, desde));
    const suma = (tipo: string) =>
      movsPeriodo.filter((m) => m.tipo_movimiento === tipo).reduce((acc, m) => acc + toNumber(m.monto), 0);
    const ingresos = suma('ingreso');
    const egresos = suma('egreso');

    // Ingresos y egresos por mes, desde el inicio del periodo hasta hoy.
    const porMes: { clave: string; mes: string; ingresos: number; egresos: number }[] = [];
    for (let d = new Date(desde.getFullYear(), desde.getMonth(), 1); d <= hoy; d.setMonth(d.getMonth() + 1)) {
      porMes.push({
        clave: `${d.getFullYear()}-${d.getMonth()}`,
        mes: `${MESES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
        ingresos: 0,
        egresos: 0,
      });
    }
    for (const m of movsPeriodo) {
      const d = new Date(m.fecha);
      const fila = porMes.find((f) => f.clave === `${d.getFullYear()}-${d.getMonth()}`);
      if (!fila) continue;
      if (m.tipo_movimiento === 'ingreso') fila.ingresos += toNumber(m.monto);
      if (m.tipo_movimiento === 'egreso') fila.egresos += toNumber(m.monto);
    }

    const porMetodo = new Map<string, number>();
    for (const v of validas) porMetodo.set(v.metodoPago, (porMetodo.get(v.metodoPago) ?? 0) + toNumber(v.total));
    const pagos = [...porMetodo.entries()]
      .filter(([, valor]) => valor > 0)
      .map(([metodo, valor]) => ({
        name: METODOS[metodo]?.nombre ?? metodo,
        color: METODOS[metodo]?.color ?? COLOR_SIN_CATEGORIA,
        value: Number(valor.toFixed(2)),
        porcentaje: totalVentas > 0 ? Math.round((valor / totalVentas) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value);

    return {
      ventasPeriodo,
      totalVentas,
      cantidad: validas.length,
      ticket: validas.length ? totalVentas / validas.length : 0,
      anuladas: ventasPeriodo.length - validas.length,
      balance: ingresos - egresos,
      ingresos,
      egresos,
      porMes,
      pagos,
    };
  }, [ventas, movimientos, periodo, hoy]);

  const handleExport = () => {
    if (!reporte) return;
    const filas: (string | number)[][] = [
      ['Folio', 'Fecha', 'Cliente', 'Documento', 'Método de pago', 'Tipo', 'Estado', 'Total'],
      ...reporte.ventasPeriodo.map((v) => [
        v.folio ?? `VTA-${v.id}`,
        new Date(v.fecha).toLocaleDateString('es-CO'),
        v.clientes ? `${v.clientes.nombres} ${v.clientes.apellidos}` : '',
        v.clientes?.numero_documento ?? '',
        METODOS[v.metodoPago]?.nombre ?? v.metodoPago,
        v.tipoVenta,
        v.estado,
        toNumber(v.total).toFixed(2),
      ]),
    ];
    descargarCsv(`reporte-ventas-${periodo}-${new Date().toISOString().slice(0, 10)}.csv`, filas);
    setExportado(true);
    setTimeout(() => setExportado(false), 3000);
  };

  const etiquetaPeriodo = PERIODOS.find((p) => p.valor === periodo)?.etiqueta.toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Reportes & Analítica Financiera
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Ventas, medios de pago y balance de ingresos y egresos ({etiquetaPeriodo})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as Periodo)}
            aria-label="Periodo del reporte"
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 shadow-2xs focus:outline-none"
          >
            {PERIODOS.map((p) => (
              <option key={p.valor} value={p.valor}>
                {p.etiqueta}
              </option>
            ))}
          </select>

          <button
            onClick={handleExport}
            disabled={!reporte || reporte.ventasPeriodo.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-marca hover:bg-marca-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
          >
            {exportado ? (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Descargado</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Exportar ventas (CSV)</span>
              </>
            )}
          </button>
        </div>
      </div>

      <Alert message={error} />

      {cargando || !reporte ? (
        <div className="min-h-[40vh] flex items-center justify-center" role="status" aria-label="Cargando">
          <div className="w-9 h-9 border-3 border-marca border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Ventas del periodo
              </span>
              <p className="text-3xl font-extrabold text-marca mt-2 tabular-nums">{money(reporte.totalVentas)}</p>
              <p className="text-xs text-slate-500 mt-1">
                {reporte.cantidad} {reporte.cantidad === 1 ? 'venta' : 'ventas'}
                {reporte.anuladas > 0 && ` · ${reporte.anuladas} anulada${reporte.anuladas === 1 ? '' : 's'} (no suman)`}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Ticket promedio
              </span>
              <p className="text-3xl font-extrabold text-slate-900 mt-2 tabular-nums">{money(reporte.ticket)}</p>
              <p className="text-xs text-slate-500 mt-1">Valor medio por venta no anulada</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Balance (ingresos − egresos)
              </span>
              <p
                className={`text-3xl font-extrabold mt-2 tabular-nums ${
                  reporte.balance >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {money(reporte.balance)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Ingresos {money(reporte.ingresos)} · Egresos {money(reporte.egresos)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="font-bold text-slate-800 text-sm">Ingresos vs egresos por mes</h3>
                <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
                  {(['ingresos', 'egresos'] as const).map((serie) => (
                    <span key={serie} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLOR_SERIE[serie] }} />
                      {serie === 'ingresos' ? 'Ingresos' : 'Egresos'}
                    </span>
                  ))}
                </div>
              </div>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reporte.porMes} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-slate-900 text-white text-xs p-2 rounded-lg space-y-1">
                              <p className="font-semibold text-slate-300">{label}</p>
                              <p className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLOR_SERIE.ingresos }} />
                                Ingresos: {money(payload[0]?.value)}
                              </p>
                              <p className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLOR_SERIE.egresos }} />
                                Egresos: {money(payload[1]?.value)}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="ingresos" name="Ingresos" fill={COLOR_SERIE.ingresos} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="egresos" name="Egresos" fill={COLOR_SERIE.egresos} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col justify-between">
              <h3 className="font-bold text-slate-800 text-sm mb-2">Medios de pago utilizados</h3>
              {reporte.pagos.length === 0 ? (
                <p className="h-56 flex items-center justify-center text-sm text-slate-400 text-center">
                  No hay ventas en este periodo.
                </p>
              ) : (
                <>
                  <div className="w-full h-56 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={reporte.pagos}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {reporte.pagos.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(valor) => money(valor)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-slate-600 border-t border-slate-100 pt-3">
                    {reporte.pagos.map((item) => (
                      <div key={item.name} className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span>
                          {item.name} · {item.porcentaje}%
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
