import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, ArrowLeft, AlertCircle } from 'lucide-react';
import { Logo } from '../components/marca/Logo';
import { loginSchema, LoginForm } from '../validations/loginSchema';
import { useAuth } from '../context/authContext';
import { rolFromUsuario, rutaInicio } from '../utils/roles';

const MODO_DESARROLLO = import.meta.env.DEV;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    // Solo en desarrollo se precargan las credenciales de prueba; en producción el formulario empieza vacío.
    defaultValues: MODO_DESARROLLO
      ? { email: 'admin@gescom.com', contrase_a: 'admin123' }
      : { email: '', contrase_a: '' },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      setSubmitting(true);
      setErrorMsg(null);
      const usuario = await login({
        email: data.email,
        contrase_a: data.contrase_a,
      });
      navigate(rutaInicio(rolFromUsuario(usuario)));
    } catch (err) {
      setErrorMsg(
        (err instanceof Error && err.message) || 'Error al iniciar sesión. Verifica tus credenciales.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const setDemoAdmin = () => {
    setValue('email', 'admin@gescom.com');
    setValue('contrase_a', 'admin123');
  };

  const setDemoClient = () => {
    setValue('email', 'cliente@gescom.com');
    setValue('contrase_a', 'cliente123');
  };

  return (
    <div className="min-h-dvh bg-paper-2 flex flex-col justify-center py-12 px-4 sm:px-6 font-sans">
      <div className="mx-auto w-full max-w-sm">
        <Link to="/" className="inline-block" aria-label="The Strip Store, volver a la tienda">
          <Logo variante="oscuro" className="w-20 h-20" />
        </Link>
        <h1 className="mt-6 text-2xl font-bold text-ink">Iniciar sesión</h1>
        <p className="mt-1 text-sm text-muted">Entra para seguir tus pedidos o gestionar la tienda.</p>

        <div className="mt-8">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 px-3.5 py-3 rounded-lg bg-error-soft border border-error-edge flex items-start gap-2.5 text-sm text-error"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div>
              <label htmlFor="f-email" className="etiqueta">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="email"
                  {...register('email')}
                  id="f-email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'f-email-error' : undefined}
                  className="campo min-h-11 text-base pl-10"
                  placeholder="tu@correo.com"
                />
              </div>
              {errors.email && (
                <p id="f-email-error" className="campo-error">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="f-contrase_a" className="etiqueta">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="password"
                  {...register('contrase_a')}
                  id="f-contrase_a"
                  autoComplete="current-password"
                  aria-invalid={!!errors.contrase_a}
                  aria-describedby={errors.contrase_a ? 'f-contrase_a-error' : undefined}
                  className="campo min-h-11 text-base pl-10"
                  placeholder="Tu contraseña"
                />
              </div>
              {errors.contrase_a && (
                <p id="f-contrase_a-error" className="campo-error">
                  {errors.contrase_a.message}
                </p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="boton w-full min-h-11 text-base">
              {submitting && (
                <span className="w-4 h-4 border-2 border-inverse-ink border-t-transparent rounded-full animate-spin" aria-hidden="true" />
              )}
              <span>{submitting ? 'Entrando…' : 'Entrar'}</span>
            </button>
          </form>

          <p className="mt-5 text-sm text-muted">
            ¿Compraste como invitado o olvidaste tu contraseña?{' '}
            <Link to="/recuperar" className="font-medium text-ink underline underline-offset-4">
              Créala o recupérala aquí
            </Link>
          </p>

          {/* Credenciales de prueba: solo en desarrollo (npm run dev), nunca en el sitio publicado */}
          {MODO_DESARROLLO && (
            <div className="mt-8 pt-6 border-t border-rule">
              <p className="text-sm text-muted mb-3">Credenciales de prueba (solo en desarrollo)</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={setDemoAdmin} className="boton-sec">
                  Admin demo
                </button>
                <button type="button" onClick={setDemoClient} className="boton-sec">
                  Cliente demo
                </button>
              </div>
            </div>
          )}
        </div>

        <Link to="/" className="mt-10 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Volver a la tienda
        </Link>
      </div>
    </div>
  );
};
