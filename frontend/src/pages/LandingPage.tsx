import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Package,
  ShoppingCart,
  Calculator,
  CreditCard,
  Users,
  ShieldCheck,
  TrendingUp,
  BarChart2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';

export const LandingPage: React.FC = () => {
  const features = [
    {
      icon: Package,
      title: 'Gestión de Inventario',
      description:
        'Control estricto de existencias, alertas tempranas de stock bajo, códigos de referencia y precios de compra/venta.',
      color: 'bg-teal-50 text-[#0D786A]',
    },
    {
      icon: ShoppingCart,
      title: 'Punto de Ventas & Facturación',
      description:
        'Emisión ágil de ventas, generación de folios correlativos, control por métodos de pago y desglose por productos.',
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      icon: Calculator,
      title: 'Contabilidad Automatizada',
      description:
        'Sincronización instantánea de ingresos por ventas y egresos operativos con cálculo automático de utilidad neta.',
      color: 'bg-blue-50 text-blue-700',
    },
    {
      icon: CreditCard,
      title: 'Cartera & Cobranzas',
      description:
        'Seguimiento a cuentas por cobrar, fechas límite de pago, conciliación y estado financiero de clientes.',
      color: 'bg-purple-50 text-purple-700',
    },
    {
      icon: Users,
      title: 'Nómina & Empleados',
      description:
        'Administración de colaboradores, asignación de cargos, sueldos base y trazabilidad por vendedor.',
      color: 'bg-amber-50 text-amber-700',
    },
    {
      icon: ShieldCheck,
      title: 'Seguridad Basada en Roles',
      description:
        'Acceso segmentado para administradores y clientes, protección de rutas y respaldo con PostgreSQL.',
      color: 'bg-slate-100 text-slate-700',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/60 text-[#0D786A] text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>GesCom 2.0 • Sistema Integral de Gestión Empresarial</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Control total de tu negocio en una{' '}
              <span className="text-[#0D786A]">plataforma unificada</span>
            </h1>

            <p className="mt-6 text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Administra inventario, ventas, ingresos, egresos, cartera de clientes y nómina de
              empleados con máxima precisión, gráficos analíticos y diseño ergonómico.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] text-white text-base font-semibold transition-all shadow-md hover:shadow-lg"
              >
                <span>Iniciar Sesión</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#modulos"
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-base font-medium transition-all shadow-xs"
              >
                Explorar Sistema
              </a>
            </div>

            {/* Quick Metrics Banner */}
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-xs text-slate-400 font-medium">Tiempo de Respuesta</span>
                <p className="text-xl font-bold text-slate-900 mt-1">&lt; 100ms</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-xs text-slate-400 font-medium">Módulos Conectados</span>
                <p className="text-xl font-bold text-[#0D786A] mt-1">10 Entidades</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-xs text-slate-400 font-medium">Conciliación Contable</span>
                <p className="text-xl font-bold text-slate-900 mt-1">100% Automática</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-xs text-slate-400 font-medium">Arquitectura</span>
                <p className="text-xl font-bold text-emerald-600 mt-1">React + Prisma</p>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle background decoration */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-emerald-100/40 blur-3xl -z-10 rounded-full pointer-events-none" />
      </section>

      {/* Features Grid Section */}
      <section id="modulos" className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Módulos diseñados para operaciones de alto rendimiento
            </h2>
            <p className="text-sm text-slate-500 mt-3">
              Cada componente de GesCom está sincronizado en tiempo real con el backend para evitar
              discrepancias y optimizar la toma de decisiones.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, index) => {
              const Icon = feat.icon;
              return (
                <div
                  key={index}
                  className="bg-slate-50/70 p-6 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-xs transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-105 ${feat.color}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800 mb-2">{feat.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{feat.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Comienza a administrar tu empresa hoy mismo
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto mt-4 text-sm leading-relaxed">
            Accede al panel de control interactivo con los roles de Administrador o Cliente y
            experimenta el flujo de trabajo de GesCom.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] text-white text-sm font-semibold transition-all shadow-md"
            >
              <span>Acceder al Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-all"
            >
              <span>Ingresar con Credenciales</span>
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
