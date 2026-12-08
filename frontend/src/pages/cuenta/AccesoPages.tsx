import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2 } from 'lucide-react';
import { Logo } from '../../components/marca/Logo';
import { Alert } from '../../components/ui/Alert';
import { accesoService } from '../../services/miCuentaService';
import { apiMessage } from '../../utils/http';
import { Campo, claseCampo } from './componentes';

const Marco: React.FC<{ titulo: string; subtitulo: string; children: React.ReactNode }> = ({ titulo, subtitulo, children }) => (
  <main className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4">
    <div className="mx-auto w-full max-w-md text-center">
      <Link to="/" className="inline-block mb-4" aria-label="The Strip Store, volver a la tienda">
        <Logo variante="oscuro" className="w-24 h-24 mx-auto" />
      </Link>
      <h1 className="text-2xl font-bold text-slate-900">{titulo}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>
    </div>
    <div className="mt-8 mx-auto w-full max-w-md bg-white py-8 px-6 sm:px-10 shadow-xl shadow-slate-200/50 rounded-2xl border border-slate-100">
      {children}
    </div>
    <p className="mt-6 text-center text-sm">
      <Link to="/login" className="text-slate-600 hover:text-slate-900 underline-offset-4 hover:underline">
        Volver a iniciar sesión
      </Link>
    </p>
  </main>
);

const Listo: React.FC<{ mensaje: string; children?: React.ReactNode }> = ({ mensaje, children }) => (
  <div role="status" className="text-center">
    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" aria-hidden="true" />
    <p className="text-sm text-slate-700">{mensaje}</p>
    {children}
  </div>
);

const botonPrincipal =
  'w-full py-3 px-4 rounded-xl text-sm font-semibold text-white bg-marca hover:bg-marca-hover transition-colors disabled:opacity-60 cursor-pointer';

const solicitarSchema = z.object({ email: z.string().trim().email('Escribe un correo válido') });

// /recuperar: para compradores sin contraseña (compraron como invitados) o que la olvidaron.
export const RecuperarPage: React.FC = () => {
  const [params] = useSearchParams();
  const [enviado, setEnviado] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof solicitarSchema>>({
    resolver: zodResolver(solicitarSchema),
    defaultValues: { email: params.get('email') ?? '' },
  });

  const enviar = async ({ email }: { email: string }) => {
    setError(null);
    try {
      setEnviado(await accesoService.solicitarEnlace(email));
    } catch (e) {
      setError(apiMessage(e, 'No se pudo enviar el enlace'));
    }
  };

  return (
    <Marco titulo="Crea o recupera tu contraseña" subtitulo="Te enviamos un enlace a tu correo para elegirla.">
      {enviado ? (
        <Listo mensaje={enviado} />
      ) : (
        <form onSubmit={handleSubmit(enviar)} noValidate className="space-y-5">
          <Alert message={error} />
          <Campo id="email" etiqueta="Correo con el que compraste" obligatorio error={errors.email?.message}>
            <input id="email" type="email" autoComplete="email" {...register('email')} className={claseCampo(!!errors.email)} />
          </Campo>
          <button type="submit" disabled={isSubmitting} className={botonPrincipal}>
            {isSubmitting ? 'Enviando…' : 'Enviar enlace'}
          </button>
        </form>
      )}
    </Marco>
  );
};

const restablecerSchema = z
  .object({
    nueva: z.string().min(8, 'Usa al menos 8 caracteres').max(72, 'Máximo 72 caracteres'),
    confirmar: z.string(),
  })
  .refine((d) => d.nueva === d.confirmar, { message: 'Las contraseñas no coinciden', path: ['confirmar'] });

// /restablecer?token=...: el enlace del correo. Sirve una sola vez y vence en 30 minutos.
export const RestablecerPage: React.FC = () => {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [listo, setListo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(token ? null : 'El enlace está incompleto. Pide uno nuevo.');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof restablecerSchema>>({
    resolver: zodResolver(restablecerSchema),
    defaultValues: { nueva: '', confirmar: '' },
  });

  const guardar = async ({ nueva }: { nueva: string }) => {
    setError(null);
    try {
      setListo(await accesoService.restablecer(token, nueva));
    } catch (e) {
      setError(apiMessage(e, 'No se pudo cambiar la contraseña'));
    }
  };

  return (
    <Marco titulo="Elige tu contraseña" subtitulo="La usarás para entrar y seguir tus pedidos.">
      {listo ? (
        <Listo mensaje={listo}>
          <Link to="/login" className={`${botonPrincipal} inline-block mt-5`}>
            Iniciar sesión
          </Link>
        </Listo>
      ) : (
        <form onSubmit={handleSubmit(guardar)} noValidate className="space-y-5">
          <Alert message={error} />
          {error && (
            <p className="text-sm -mt-2">
              <Link to="/recuperar" className="font-semibold text-slate-800 underline underline-offset-4">
                Pedir un enlace nuevo
              </Link>
            </p>
          )}
          <Campo id="nueva" etiqueta="Nueva contraseña" obligatorio error={errors.nueva?.message} ayuda="Mínimo 8 caracteres.">
            <input id="nueva" type="password" autoComplete="new-password" {...register('nueva')} className={claseCampo(!!errors.nueva)} />
          </Campo>
          <Campo id="confirmar" etiqueta="Repítela" obligatorio error={errors.confirmar?.message}>
            <input id="confirmar" type="password" autoComplete="new-password" {...register('confirmar')} className={claseCampo(!!errors.confirmar)} />
          </Campo>
          <button type="submit" disabled={isSubmitting || !token} className={botonPrincipal}>
            {isSubmitting ? 'Guardando…' : 'Guardar contraseña'}
          </button>
        </form>
      )}
    </Marco>
  );
};
