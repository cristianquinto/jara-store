import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, ShieldCheck, Zap, Server, Headphones } from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';

export const AboutPage: React.FC = () => {
  const plans = [
    {
      name: 'Emprendedor',
      price: '$19',
      period: '/mes',
      description: 'Ideal para negocios unipersonales o comercios que inician.',
      features: [
        'Hasta 500 productos en inventario',
        'Registro de ventas y facturación básica',
        'Módulo de clientes esencial',
        '1 usuario administrador',
        'Soporte estándar por correo',
      ],
      popular: false,
      cta: 'Elegir Plan Emprendedor',
    },
    {
      name: 'Pyme Pro',
      price: '$49',
      period: '/mes',
      description: 'Perfecto para empresas en crecimiento con múltiples colaboradores.',
      features: [
        'Inventario y catálogo ilimitado',
        'Punto de ventas & folios correlativos',
        'Contabilidad automática y libro diario',
        'Gestión de cobranza y cuentas por cobrar',
        'Hasta 10 empleados con roles asignables',
        'Alertas de stock bajo en tiempo real',
        'Soporte prioritario 24/7',
      ],
      popular: true,
      cta: 'Probar Gratis por 14 Días',
    },
    {
      name: 'Corporativo',
      price: '$99',
      period: '/mes',
      description: 'Para organizaciones consolidadas con altos volúmenes de transacciones.',
      features: [
        'Todo lo de Pyme Pro sin límites',
        'Multi-sucursal y multi-almacén',
        'Integración completa con API RESTful',
        'Acceso directo a base de datos PostgreSQL',
        'Módulos de auditoría y registros de auditoría',
        'Gerente de cuenta dedicado',
      ],
      popular: false,
      cta: 'Contactar a Ventas',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <PublicNavbar />

      <section className="pt-16 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D786A] bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Planes & Servicios
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 mt-4 tracking-tight">
              Precios transparentes para potenciar tu empresa
            </h1>
            <p className="text-slate-600 text-sm md:text-base mt-4 leading-relaxed">
              Selecciona el plan que mejor se adapte a tu escala de operaciones. Todos los planes
              incluyen acceso a la API y actualizaciones continuas del sistema.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
            {plans.map((p, idx) => (
              <div
                key={idx}
                className={`rounded-2xl p-8 flex flex-col justify-between transition-all bg-white ${
                  p.popular
                    ? 'border-2 border-[#0D786A] shadow-xl relative scale-105 z-10'
                    : 'border border-slate-200/80 shadow-xs hover:shadow-md'
                }`}
              >
                {p.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#0D786A] text-white text-[11px] font-bold uppercase px-3 py-1 rounded-full tracking-wider shadow-xs">
                    Más Popular
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{p.description}</p>

                  <div className="my-6 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900">{p.price}</span>
                    <span className="text-xs text-slate-400 font-medium">{p.period}</span>
                  </div>

                  <div className="border-t border-slate-100 pt-6 space-y-3">
                    {p.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs text-slate-600">
                        <Check className="w-4 h-4 text-[#0D786A] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100">
                  <Link
                    to="/login"
                    className={`w-full py-3 rounded-xl text-center text-xs font-semibold block transition-all shadow-xs ${
                      p.popular
                        ? 'bg-[#0D786A] hover:bg-[#0a5f54] text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    {p.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
