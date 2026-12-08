import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { Alert } from '../components/ui/Alert';
import api from '../services/api';
import { apiMessage } from '../utils/http';
import { enlaceWhatsapp, useInfoTienda } from '../hooks/useInfoTienda';

const MOTIVOS = ['Mi pedido', 'Tallas y productos', 'Cambios', 'Pagos', 'Otro motivo'] as const;

// Mismos límites que valida el backend en POST /contacto.
const contactSchema = z.object({
  nombre: z.string().trim().min(2, 'Ingresa tu nombre').max(80),
  email: z.string().trim().email('Correo inválido').max(100),
  asunto: z.enum(MOTIVOS, { message: 'Elige un motivo' }),
  mensaje: z
    .string()
    .trim()
    .min(10, 'El mensaje debe tener al menos 10 caracteres')
    .max(3000, 'Máximo 3000 caracteres'),
});

type ContactForm = z.infer<typeof contactSchema>;

// Si la persona ya compró desde este navegador, el checkout guardó su nombre y correo.
function datosGuardados(): Partial<ContactForm> {
  try {
    const d = JSON.parse(localStorage.getItem('datosComprador') || '{}') as {
      nombres?: string;
      apellidos?: string;
      email?: string;
    };
    return {
      nombre: [d.nombres, d.apellidos].filter(Boolean).join(' '),
      email: d.email ?? '',
    };
  } catch {
    return {};
  }
}

const inputCls =
  'w-full text-sm bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none';

const Campo: React.FC<{ label: string; error?: string; children: React.ReactNode }> = ({ label, error, children }) => (
  <label className="block">
    <span className="block text-sm font-medium text-slate-700 mb-1.5">{label}</span>
    {children}
    {error && <span className="block text-xs text-rose-600 mt-1">{error}</span>}
  </label>
);

export const ContactPage: React.FC = () => {
  const info = useInfoTienda();
  const [sent, setSent] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof contactSchema>, unknown, ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { nombre: '', email: '', asunto: 'Mi pedido', mensaje: '', ...datosGuardados() },
  });
  const asunto = useWatch({ control, name: 'asunto' });

  // El backend reenvía el mensaje al correo de la tienda (POST /contacto).
  const onSubmit = async (data: ContactForm) => {
    setErrorEnvio(null);
    try {
      await api.post('/contacto', data);
      setSent(true);
      reset({ ...data, mensaje: '' });
    } catch (error) {
      setErrorEnvio(apiMessage(error, 'No pudimos enviar tu mensaje. Intenta de nuevo.'));
    }
  };

  const canales = [
    info?.telefono && { icon: Phone, texto: info.telefono, href: `tel:${info.telefono.replace(/[^\d+]/g, '')}` },
    info?.email && { icon: Mail, texto: info.email, href: `mailto:${info.email}` },
    info?.ciudad && { icon: MapPin, texto: info.ciudad },
    info?.horario && { icon: Clock, texto: info.horario },
  ].filter(Boolean) as { icon: React.ElementType; texto: string; href?: string }[];

  const formularioDisponible = info?.contactoDisponible !== false;

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans text-slate-900">
      <PublicNavbar />
      <main className="flex-1 py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D786A]">Contacto</span>
            <h1 className="mt-3 text-4xl md:text-5xl font-extrabold tracking-tight">¿En qué te podemos ayudar?</h1>
            <p className="mt-4 text-slate-500 text-lg leading-relaxed">
              Escríbenos si tienes dudas sobre tallas, el estado de tu pedido, pagos o cambios. Te respondemos lo
              antes posible.
            </p>

            {info?.whatsapp && (
              <a
                href={enlaceWhatsapp(info.whatsapp, 'Hola, tengo una pregunta.')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white font-semibold transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Escríbenos por WhatsApp
              </a>
            )}

            {canales.length > 0 && (
              <ul className="mt-8 space-y-4">
                {canales.map(({ icon: Icono, texto, href }) => (
                  <li key={texto} className="flex items-center gap-3 text-slate-600">
                    <span className="w-10 h-10 rounded-xl bg-white border border-stone-100 shadow-sm flex items-center justify-center text-[#0D786A] shrink-0">
                      <Icono className="w-4 h-4" />
                    </span>
                    {href ? (
                      <a href={href} className="hover:text-[#0D786A] transition-colors">
                        {texto}
                      </a>
                    ) : (
                      texto
                    )}
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-8 text-sm text-slate-500">
              ¿Dudas sobre envíos o cambios? Revisa{' '}
              <Link to="/como-comprar" className="font-semibold text-[#0D786A] hover:underline">
                cómo comprar
              </Link>
              .
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-stone-100 shadow-sm p-7 md:p-9">
            {sent ? (
              <div className="text-center py-10">
                <CheckCircle2 className="w-14 h-14 text-[#0D786A] mx-auto" />
                <h2 className="mt-4 text-2xl font-bold">¡Mensaje enviado!</h2>
                <p className="mt-2 text-slate-500">Te responderemos al correo que nos dejaste.</p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 text-sm font-semibold text-[#0D786A] hover:underline cursor-pointer"
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <h2 className="text-xl font-bold">Envíanos un mensaje</h2>
                {!formularioDisponible && (
                  <Alert
                    message={
                      info?.whatsapp || canales.length > 0
                        ? 'El formulario no está disponible en este momento. Contáctanos por los canales de la izquierda.'
                        : 'El formulario no está disponible en este momento. Intenta de nuevo más tarde.'
                    }
                  />
                )}
                <Alert message={errorEnvio} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Campo label="Nombre" error={errors.nombre?.message}>
                    <input {...register('nombre')} autoComplete="name" className={inputCls} />
                  </Campo>
                  <Campo label="Correo" error={errors.email?.message}>
                    <input {...register('email')} type="email" autoComplete="email" className={inputCls} />
                  </Campo>
                </div>

                <Campo label="Motivo" error={errors.asunto?.message}>
                  <select {...register('asunto')} className={inputCls}>
                    {MOTIVOS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </Campo>

                <Campo label="Mensaje" error={errors.mensaje?.message}>
                  <textarea
                    {...register('mensaje')}
                    rows={5}
                    placeholder={
                      asunto === 'Mi pedido' || asunto === 'Cambios' || asunto === 'Pagos'
                        ? 'Incluye tu número de pedido (por ejemplo, VTA-12) para ayudarte más rápido.'
                        : 'Cuéntanos qué necesitas.'
                    }
                    className={`${inputCls} resize-y`}
                  />
                </Campo>

                <button
                  type="submit"
                  disabled={isSubmitting || !formularioDisponible}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition-colors cursor-pointer"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {isSubmitting ? 'Enviando…' : 'Enviar mensaje'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};
