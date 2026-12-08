import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, MapPin, Phone, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { Alert } from '../components/ui/Alert';
import api from '../services/api';
import { apiMessage } from '../utils/http';

const contactSchema = z.object({
  nombre: z.string().min(2, 'Ingresa tu nombre'),
  email: z.string().email('Correo inválido'),
  asunto: z.string().min(4, 'Indica un asunto'),
  mensaje: z.string().min(10, 'El mensaje debe tener al menos 10 caracteres'),
});

type ContactForm = z.infer<typeof contactSchema>;

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof contactSchema>, unknown, ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  // El backend reenvía el mensaje al correo de la tienda (POST /contacto).
  const onSubmit = async (data: ContactForm) => {
    setErrorEnvio(null);
    try {
      await api.post('/contacto', data);
      setSent(true);
      reset();
    } catch (error) {
      setErrorEnvio(apiMessage(error, 'No pudimos enviar tu mensaje. Intenta de nuevo.'));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <PublicNavbar />
      <section className="flex-1 py-16">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D786A] bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Contacto
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-4 tracking-tight">
              Hablemos de tu operación comercial
            </h1>
            <p className="text-sm text-slate-600 mt-4 leading-relaxed">
              Escríbenos para una demostración de GesCom, soporte de implementación o dudas sobre
              inventario, ventas y contabilidad.
            </p>
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Mail className="w-4 h-4 text-[#0D786A]" />
                soporte@gescom.com
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Phone className="w-4 h-4 text-[#0D786A]" />
                +57 300 123 4567
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-[#0D786A]" />
                Bogotá D.C., Colombia
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:p-8">
            {sent ? (
              <div className="text-center py-10">
                <CheckCircle2 className="w-12 h-12 text-[#0D786A] mx-auto mb-3" />
                <h2 className="text-lg font-bold text-slate-900">Mensaje enviado</h2>
                <p className="text-sm text-slate-500 mt-2">
                  Recibimos tu mensaje. Te responderemos al correo que nos dejaste.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 text-sm font-semibold text-[#0D786A] cursor-pointer"
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Alert message={errorEnvio} />
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre</label>
                  <input
                    {...register('nombre')}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
                  />
                  {errors.nombre && <p className="text-xs text-rose-500 mt-1">{errors.nombre.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
                  />
                  {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Asunto</label>
                  <input
                    {...register('asunto')}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
                  />
                  {errors.asunto && <p className="text-xs text-rose-500 mt-1">{errors.asunto.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mensaje</label>
                  <textarea
                    rows={4}
                    {...register('mensaje')}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
                  />
                  {errors.mensaje && <p className="text-xs text-rose-500 mt-1">{errors.mensaje.message}</p>}
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0D786A] hover:bg-[#0a5f54] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {isSubmitting ? 'Enviando…' : 'Enviar mensaje'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
};
