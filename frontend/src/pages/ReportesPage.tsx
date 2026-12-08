import React, { useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, CheckCircle } from 'lucide-react';
import { ventasService } from '../services/ventasService';
import { contabilidadService } from '../services/contabilidadService';
import { Alert } from '../components/ui/Alert';
import { apiMessage } from '../utils/http';
import { money, toNumber } from '../utils/format';
import type { Contabilidad, Venta } from '../types';
import { colorMetodoPago, colorSerie, colorSinCategoria, colorReticula, colorEje } from '../config/coloresGraficos';
import { Cifras } from '../components/ui/Cifras';

type Periodo = '30d' | '90d' | 'ano' | '12m';

const PERIODOS: { valor: Periodo; etiqueta: string }[] = [
  { valor: '30d', etiqueta: 'Últimos 30 días' },
  { valor: '90d', etiqueta: 'Últimos 90 días' },
  { valor: 'ano', etiqueta: 'Año en curso' },
  { valor: '12m', etiqueta: 'Últimos 12 meses' },
];

const METODOS: Record<string, { nombre: string }> = {
  efectivo: { nombre: 'Efectivo' },
  transferencia: { nombre: 'Transferencia' },
  tarjeta: { nombre: 'Tarjeta' },
  credito: { nombre: 'Crédito' },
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
    const colores = colorMetodoPago();
    const pagos = [...porMetodo.entries()]
      .filter(([, valor]) => valor > 0)
      .map(([metodo, valor]) => ({
        name: METODOS[metodo]?.nombre ?? metodo,
        color: colores[metodo] ?? colorSinCategoria(),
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

  const serie = colorSerie();

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Reportes &amp; analítica financiera</h1>
          <p className="text-sm text-muted mt-1">
            Ventas, medios de pago y balance de ingresos y egresos ({etiquetaPeriodo})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as Periodo)}
            aria-label="Periodo del reporte"
            className="campo w-auto pr-8"
          >
            {PERIODOS.map((p) => (
              <option key={p.valor} value={p.valor}>
                {p.etiqueta}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExport}
            disabled={!reporte || reporte.ventasPeriodo.length === 0}
            className="boton"
          >
            {exportado ? (
              <>
                <CheckCircle className="w-4 h-4" aria-hidden="true" />
                <span role="status">Descargado</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Exportar ventas (CSV)</span>
              </>
            )}
          </button>
        </div>
      </div>

      <Alert message={error} />

      {cargando || !reporte ? (
        <div className="min-h-[40vh] flex items-center justify-center" role="status" aria-label="Cargando">
          <div className="w-8 h-8 border-2 border-ink border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <Cifras
            cifras={[
              {
                etiqueta: 'Ventas del periodo',
                valor: money(reporte.totalVentas),
                detalle: (
                  <>
                    {reporte.cantidad} {reporte.cantidad === 1 ? 'venta' : 'ventas'}
                    {reporte.anuladas > 0 && (
                      <>
                        <br />
                        {reporte.anuladas} anulada{reporte.anuladas === 1 ? '' : 's'} (no suman)
                      </>
                    )}
                  </>
                ),
              },
              { etiqueta: 'Ticket promedio', valor: money(reporte.ticket), detalle: 'Valor medio por venta no anulada' },
              {
                etiqueta: 'Balance (ingresos − egresos)',
                valor: money(reporte.balance),
                tono: reporte.balance < 0 ? 'error' : 'normal',
                detalle: (
                  <>
                    Ingresos {money(reporte.ingresos)}
                    <br />
                    Egresos {money(reporte.egresos)}
                  </>
                ),
              },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-10 gap-y-10">
            <section className="lg:col-span-2 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-ink">
                <h2 className="text-lg font-bold text-ink">Ingresos vs egresos por mes</h2>
                <ul className="flex items-center gap-5 text-sm text-ink-2" aria-label="Leyenda">
                  {(['ingresos', 'egresos'] as const).map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: serie[s] }} aria-hidden="true" />
                      {s === 'ingresos' ? 'Ingresos' : 'Egresos'}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="w-full h-64 pt-4" role="img" aria-label="Gráfico de barras de ingresos y egresos por mes">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reporte.porMes} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2}>
                    <CartesianGrid vertical={false} stroke={colorReticula()} />
                    <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: colorEje() }} />
                    <YAxis axisLine={false} tickLine={false} width={56} tick={{ fontSize: 12, fill: colorEje() }} />
                    <Tooltip
                      cursor={{ fill: colorReticula(), opacity: 0.4 }}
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
                    <Bar dataKey="ingresos" name="Ingresos" fill={serie.ingresos} radius={[4, 4, 0, 0]} maxBarSize={24} />
                    <Bar dataKey="egresos" name="Egresos" fill={serie.egresos} radius={[4, 4, 0, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Medios de pago: partes de un todo, en una sola barra apilada y su lista con cifras */}
            <section className="min-w-0">
              <div className="pb-3 border-b border-ink">
                <h2 className="text-lg font-bold text-ink">Medios de pago utilizados</h2>
              </div>
              {reporte.pagos.length === 0 ? (
                <p className="py-10 text-sm text-muted text-center">No hay ventas en este periodo.</p>
              ) : (
                <>
                  <div
                    className="mt-5 flex h-6 w-full gap-0.5 overflow-hidden rounded"
                    role="img"
                    aria-label={reporte.pagos.map((p) => `${p.name} ${p.porcentaje}%`).join(', ')}
                  >
                    {reporte.pagos.map((item) => (
                      <div
                        key={item.name}
                        title={`${item.name}: ${money(item.value)}`}
                        style={{ flexGrow: item.value, flexBasis: 0, backgroundColor: item.color }}
                      />
                    ))}
                  </div>
                  <ul className="mt-4">
                    {reporte.pagos.map((item) => (
                      <li key={item.name} className="flex items-center justify-between gap-3 py-2.5 border-b border-rule text-sm">
                        <span className="flex items-center gap-2 text-ink-2">
                          <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: item.color }} aria-hidden="true" />
                          {item.name}
                        </span>
                        <span className="num text-ink">
                          {money(item.value)} <span className="text-muted">({item.porcentaje}%)</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};
