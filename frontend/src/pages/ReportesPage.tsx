import React, { useState } from 'react';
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
  Legend,
} from 'recharts';
import {
  Download,
  Calendar,
  TrendingUp,
  FileSpreadsheet,
  CheckCircle,
  FileCheck,
} from 'lucide-react';
import { localStore } from '../services/store';

export const ReportesPage: React.FC = () => {
  const [periodo, setPeriodo] = useState('mes');
  const [exportado, setExportado] = useState(false);

  const ventas = localStore.getVentas();
  const contabilidad = localStore.getContabilidad();
  const productos = localStore.getProductos();

  // Ventas por método de pago
  const paymentMethodsData = [
    { name: 'Efectivo', value: 70, color: '#0D786A' },
    { name: 'Transferencia', value: 20, color: '#10b981' },
    { name: 'Tarjeta', value: 10, color: '#6366f1' },
  ];

  // Ventas mensuales
  const monthlyData = [
    { mes: 'Abr', ventas: 0, costo: 0 },
    { mes: 'May', ventas: 0, costo: 0 },
    { mes: 'Jun', ventas: 0, costo: 0 },
    { mes: 'Jul', ventas: 0, costo: 0 },
    { mes: 'Ago', ventas: 0, costo: 0 },
    { mes: 'Sep', ventas: 12.76, costo: 8.50 },
  ];

  const handleExport = () => {
    setExportado(true);
    setTimeout(() => setExportado(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Reportes & Analítica Financiera
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Métricas de rendimiento comercial, distribución de pagos y balance consolidado
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 shadow-2xs focus:outline-none"
          >
            <option value="mes">Últimos 30 días</option>
            <option value="trimestre">Tercer Trimestre</option>
            <option value="ano">Año en curso (2026)</option>
          </select>

          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0D786A] hover:bg-[#0a5f54] text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
          >
            {exportado ? (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Exportado con éxito</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Exportar Informe</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid of Report summaries */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Margen Bruto Comercial
          </span>
          <p className="text-3xl font-extrabold text-[#0D786A] mt-2">33.4%</p>
          <p className="text-xs text-slate-500 mt-1">Margen promedio por ítem vendido</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Ticket Promedio
          </span>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">$12.76</p>
          <p className="text-xs text-slate-500 mt-1">Valor medio por transacción</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Índice de Rotación
          </span>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">100%</p>
          <p className="text-xs text-slate-500 mt-1">Rotación sobre el inventario inicial</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ventas vs Costos */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col justify-between">
          <h3 className="font-bold text-slate-800 text-sm mb-4">
            Comparativa de Ventas vs Costo de Mercancía
          </h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white text-xs p-2 rounded-lg space-y-1">
                          <p className="font-semibold text-slate-300">{label}</p>
                          <p className="text-emerald-400">Ventas: ${Number(payload[0]?.value).toFixed(2)}</p>
                          <p className="text-slate-300">Costo: ${Number(payload[1]?.value).toFixed(2)}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="ventas" name="Ventas" fill="#0D786A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="costo" name="Costo" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Canales de Pago */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col justify-between">
          <h3 className="font-bold text-slate-800 text-sm mb-2">
            Medios de Pago Utilizados
          </h3>
          <div className="w-full h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentMethodsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {paymentMethodsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs font-medium text-slate-600 border-t border-slate-100 pt-3">
            {paymentMethodsData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
