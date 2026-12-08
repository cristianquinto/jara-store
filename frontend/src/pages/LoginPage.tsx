import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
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
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Logo and Brand */}
        <Link to="/" className="inline-block mb-4" aria-label="The Strip Store — volver a la tienda">
          <Logo variante="oscuro" className="w-28 h-28 mx-auto" />
        </Link>
        <h2 className="text-2xl font-bold text-slate-900">Iniciar Sesión</h2>
        <p className="mt-1 text-xs text-slate-500">
          Entra para seguir tus pedidos o gestionar la tienda
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 rounded-2xl border border-slate-100 sm:px-10">
          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200/60 flex items-center gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="email"
                  {...register('email')}
                  className={`block w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-marca/20 focus:border-marca transition-all ${
                    errors.email ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                  }`}
                  placeholder="ejemplo@gescom.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-[11px] text-rose-600 font-medium">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Contraseña
              </label>
              <div className="relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="password"
                  {...register('contrase_a')}
                  className={`block w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-marca/20 focus:border-marca transition-all ${
                    errors.contrase_a ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                  }`}
                  placeholder="••••••••"
                />
              </div>
              {errors.contrase_a && (
                <p className="mt-1 text-[11px] text-rose-600 font-medium">
                  {errors.contrase_a.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-xs text-sm font-semibold text-white bg-marca hover:bg-marca-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-marca transition-all disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Entrar al Sistema</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            ¿Compraste como invitado o olvidaste tu contraseña?{' '}
            <Link to="/recuperar" className="font-semibold text-slate-800 underline underline-offset-4">
              Créala o recupérala aquí
            </Link>
          </p>

          {/* Credenciales de prueba: solo en desarrollo (npm run dev), nunca en el sitio publicado */}
          {MODO_DESARROLLO && (
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center mb-3">
              Credenciales de prueba rápida
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={setDemoAdmin}
                className="px-3 py-2 text-xs font-medium text-marca bg-neutral-100 hover:bg-neutral-200/80 rounded-xl transition-colors border border-neutral-300/50 text-center cursor-pointer"
              >
                Admin Demo
              </button>
              <button
                type="button"
                onClick={setDemoClient}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors border border-slate-200 text-center cursor-pointer"
              >
                Cliente Demo
              </button>
            </div>
          </div>
          )}
        </div>

        <div className="text-center mt-6">
          <Link to="/" className="text-xs text-slate-500 hover:text-marca transition-colors">
            ← Volver a la página principal
          </Link>
        </div>
      </div>
    </div>
  );
};
