import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  ChevronDown,
  ClipboardList,
  Landmark,
  MessageCircle,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { POLITICAS } from '../config/politicasTienda';
import { enlaceWhatsapp, useInfoTienda } from '../hooks/useInfoTienda';

const pasos = [
  {
    icon: ShoppingBag,
    titulo: 'Elige tus prendas',
    texto: 'Explora la colección y agrega al carrito las que te gusten.',
  },
  {
    icon: ClipboardList,
    titulo: 'Completa tus datos',
    texto: 'Sin crear cuenta: solo tu nombre, contacto y dirección de envío.',
  },
  {
    icon: Banknote,
    titulo: 'Elige cómo pagar',
    texto: 'En efectivo al recibir o por transferencia bancaria.',
  },
  {
    icon: PackageCheck,
    titulo: 'Recibe tu pedido',
    texto: 'Te contactamos para coordinar la entrega en tu puerta.',
  },
];

const preguntas = [
  {
    pregunta: '¿Necesito crear una cuenta para comprar?',
    respuesta: 'No. Compras como invitado: solo completas tus datos de envío al finalizar la compra.',
  },
  {
    pregunta: '¿Cómo sé que recibieron mi pedido?',
    respuesta:
      'Al confirmar la compra ves tu número de pedido (por ejemplo, VTA-12). Guárdalo: es la referencia para cualquier consulta, pago o cambio.',
  },
  {
    pregunta: '¿Cuándo pago si elijo transferencia?',
    respuesta:
      'Al confirmar el pedido te mostramos los datos de la cuenta. Usa tu número de pedido como referencia; despachamos cuando confirmamos el pago.',
  },
  {
    pregunta: '¿Qué pasa si una prenda se agota mientras compro?',
    respuesta:
      'Revisamos el inventario al confirmar el pedido. Si alguna prenda ya no está disponible te lo indicamos antes de registrar la compra, sin cobrarte nada.',
  },
  {
    pregunta: '¿Puedo cambiar la talla?',
    respuesta: `Sí. Tienes ${POLITICAS.diasCambio} días desde que recibes tu pedido para cambiar una prenda.`,
  },
];

const Seccion: React.FC<{ id: string; icon: React.ElementType; titulo: string; children: React.ReactNode }> = ({
  id,
  icon: Icono,
  titulo,
  children,
}) => (
  <section id={id} className="scroll-mt-24 bg-white rounded-3xl border border-stone-100 shadow-sm p-7 md:p-9">
    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#0D786A] flex items-center justify-center">
      <Icono className="w-6 h-6" />
    </div>
    <h2 className="mt-5 text-xl font-bold text-slate-900">{titulo}</h2>
    <div className="mt-3 text-slate-600 leading-relaxed space-y-3">{children}</div>
  </section>
);

export const ComoComprarPage: React.FC = () => {
  const info = useInfoTienda();
  const { hash } = useLocation();

  // Los enlaces del pie de página apuntan a #pagos, #envios y #cambios.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans text-slate-900">
      <PublicNavbar />

      <main className="flex-1">
        {/* Encabezado y pasos */}
        <section className="py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D786A]">Cómo comprar</span>
              <h1 className="mt-3 text-4xl md:text-5xl font-extrabold tracking-tight">Compra fácil, rápido y con estilo</h1>
              <p className="mt-4 text-slate-500 text-lg">
                Haz tu pedido en pocos minutos, sin registrarte, y paga como prefieras.
              </p>
            </div>

            <ol className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {pasos.map(({ icon: Icono, titulo, texto }, i) => (
                <li key={titulo} className="bg-white rounded-3xl border border-stone-100 shadow-sm p-7">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-[#0D786A] text-white flex items-center justify-center">
                      <Icono className="w-6 h-6" />
                    </div>
                    <span className="text-4xl font-extrabold text-stone-200 tabular-nums" aria-hidden="true">
                      {i + 1}
                    </span>
                  </div>
                  <h2 className="mt-5 font-bold text-slate-900">{titulo}</h2>
                  <p className="mt-2 text-sm text-slate-500 leading-relaxed">{texto}</p>
                </li>
              ))}
            </ol>

            <div className="mt-10 text-center">
              <a
                href="/#coleccion"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] text-white font-semibold shadow-lg shadow-teal-900/10 transition-colors"
              >
                Ver colección
                <ArrowRight className="w-5 h-5" />
              </a>
            </div>
          </div>
        </section>

        {/* Pagos, envíos y cambios */}
        <section className="pb-16 md:pb-24">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Seccion id="pagos" icon={Landmark} titulo="Medios de pago">
              <p>
                <strong className="text-slate-900">Efectivo contra entrega:</strong> pagas cuando recibes tu pedido.
              </p>
              <p>
                <strong className="text-slate-900">Transferencia bancaria:</strong> al confirmar el pedido te mostramos
                los datos de la cuenta. Despachamos cuando confirmamos el pago.
              </p>
            </Seccion>

            <Seccion id="envios" icon={Truck} titulo="Envíos">
              <p>{POLITICAS.envio.cobertura}</p>
              <p>{POLITICAS.envio.coordinacion}</p>
            </Seccion>

            <Seccion id="cambios" icon={RotateCcw} titulo="Cambios">
              <p>
                Tienes <strong className="text-slate-900">{POLITICAS.diasCambio} días</strong> desde que recibes tu
                pedido para cambiar una prenda.
              </p>
              <ul className="space-y-2 text-sm">
                {POLITICAS.condicionesCambio.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0D786A] shrink-0" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
            </Seccion>
          </div>
        </section>

        {/* Preguntas frecuentes */}
        <section className="pb-20 md:pb-28">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-center">Preguntas frecuentes</h2>
            <div className="mt-10 space-y-3">
              {preguntas.map(({ pregunta, respuesta }) => (
                <details
                  key={pregunta}
                  className="group bg-white rounded-2xl border border-stone-100 shadow-sm open:shadow-md transition-shadow"
                >
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                    {pregunta}
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-6 pb-5 -mt-1 text-slate-600 leading-relaxed">{respuesta}</p>
                </details>
              ))}
            </div>

            <div className="mt-12 rounded-3xl bg-slate-900 text-white px-8 py-10 text-center">
              <h2 className="text-2xl font-bold">¿Tienes otra pregunta?</h2>
              <p className="mt-2 text-slate-300">Escríbenos y te ayudamos con tallas, pedidos o cambios.</p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                {info?.whatsapp && (
                  <a
                    href={enlaceWhatsapp(info.whatsapp, 'Hola, tengo una pregunta sobre la tienda.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white font-semibold transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Escríbenos por WhatsApp
                  </a>
                )}
                <Link
                  to="/contacto"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-stone-100 text-slate-900 font-semibold transition-colors"
                >
                  Ir a contacto
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
