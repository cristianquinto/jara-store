import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Landmark,
  MessageCircle,
  RotateCcw,
  Truck,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { POLITICAS } from '../config/politicasTienda';
import { enlaceWhatsapp, useInfoTienda } from '../hooks/useInfoTienda';

const pasos = [
  {
    titulo: 'Elige tus prendas',
    texto: 'Explora la colección y agrega al carrito las que te gusten.',
  },
  {
    titulo: 'Completa tus datos',
    texto: 'Sin crear cuenta: solo tu nombre, contacto y dirección de envío.',
  },
  {
    titulo: 'Elige cómo pagar',
    texto: 'En efectivo al recibir o por transferencia bancaria.',
  },
  {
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
  <section id={id} className="scroll-mt-24 border-t border-ink pt-5">
    <h2 className="flex items-center gap-2.5 text-xl font-bold text-ink">
      <Icono className="w-5 h-5 shrink-0" aria-hidden="true" />
      {titulo}
    </h2>
    <div className="mt-3 text-ink-2 leading-relaxed space-y-3">{children}</div>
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
    <div className="min-h-dvh bg-paper-2 flex flex-col font-sans text-ink">
      <PublicNavbar />

      <main className="flex-1">
        {/* Encabezado y pasos */}
        <section className="py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Cómo comprar</h1>
              <p className="mt-4 text-ink-2 text-lg">
                Haz tu pedido en pocos minutos, sin registrarte, y paga como prefieras.
              </p>
            </div>

            <ol className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
              {pasos.map(({ titulo, texto }, i) => (
                <li key={titulo} className="border-t border-ink pt-5 pb-8">
                  <span className="num block text-5xl font-bold text-ink leading-none" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h2 className="mt-5 text-lg font-bold text-ink">{titulo}</h2>
                  <p className="mt-2 text-ink-2 leading-relaxed">{texto}</p>
                </li>
              ))}
            </ol>

            <div className="mt-4">
              <a
                href="/#coleccion"
                className="inline-flex items-center gap-2 px-8 min-h-12 rounded-full bg-accent hover:bg-accent-hover text-accent-ink font-medium transition-colors whitespace-nowrap"
              >
                Ver colección
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Pagos, envíos y cambios */}
        <section className="pb-16 md:pb-24">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-x-10 gap-y-12">
            <Seccion id="pagos" icon={Landmark} titulo="Medios de pago">
              <p>
                <strong className="text-ink">Efectivo contra entrega:</strong> pagas cuando recibes tu pedido.
              </p>
              <p>
                <strong className="text-ink">Transferencia bancaria:</strong> al confirmar el pedido te mostramos
                los datos de la cuenta. Despachamos cuando confirmamos el pago.
              </p>
            </Seccion>

            <Seccion id="envios" icon={Truck} titulo="Envíos">
              <p>{POLITICAS.envio.cobertura}</p>
              <p>{POLITICAS.envio.coordinacion}</p>
            </Seccion>

            <Seccion id="cambios" icon={RotateCcw} titulo="Cambios">
              <p>
                Tienes <strong className="text-ink">{POLITICAS.diasCambio} días</strong> desde que recibes tu
                pedido para cambiar una prenda.
              </p>
              <ul className="space-y-2 list-disc pl-5 marker:text-muted">
                {POLITICAS.condicionesCambio.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Seccion>
          </div>
        </section>

        {/* Preguntas frecuentes */}
        <section className="pb-20 md:pb-28">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="text-3xl font-bold tracking-tight">Preguntas frecuentes</h2>
            <div className="mt-8 border-t border-ink">
              {preguntas.map(({ pregunta, respuesta }) => (
                <details
                  key={pregunta}
                  className="group border-b border-rule"
                >
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none py-5 font-medium text-ink hover:text-ink-2 [&::-webkit-details-marker]:hidden">
                    {pregunta}
                    <ChevronDown className="w-5 h-5 text-muted shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="pb-5 -mt-1 text-ink-2 leading-relaxed">{respuesta}</p>
                </details>
              ))}
            </div>

            <div className="mt-12 rounded-xl bg-inverse text-inverse-ink px-8 py-10 text-center">
              <h2 className="text-2xl font-bold">¿Tienes otra pregunta?</h2>
              <p className="mt-2 text-inverse-muted">Escríbenos y te ayudamos con tallas, pedidos o cambios.</p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                {info?.whatsapp && (
                  <a
                    href={enlaceWhatsapp(info.whatsapp, 'Hola, tengo una pregunta sobre la tienda.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-whatsapp hover:bg-whatsapp-hover text-ink font-medium transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    Escríbenos por WhatsApp
                  </a>
                )}
                <Link
                  to="/contacto"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-paper hover:bg-paper-3 text-ink font-medium transition-colors"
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
