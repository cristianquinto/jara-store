import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, KeyRound, UserRound } from 'lucide-react';
import { Alert } from '../../components/ui/Alert';
import { useAuth } from '../../context/authContext';
import { miCuentaService, type Perfil } from '../../services/miCuentaService';
import { apiMessage } from '../../utils/http';
import { Campo, claseCampo } from './componentes';

const perfilSchema = z.object({
  nombres: z.string().trim().min(2, 'Escribe al menos 2 caracteres').max(30, 'Máximo 30 caracteres'),
  apellidos: z.string().trim().min(2, 'Escribe al menos 2 caracteres').max(30, 'Máximo 30 caracteres'),
  telefono: z.string().trim().min(7, 'El teléfono debe tener al menos 7 dígitos').max(17, 'Máximo 17 caracteres'),
  direccion: z.string().trim().max(200, 'Máximo 200 caracteres'),
  ciudad: z.string().trim().max(50, 'Máximo 50 caracteres'),
  departamento: z.string().trim().max(50, 'Máximo 50 caracteres'),
});
type PerfilForm = z.infer<typeof perfilSchema>;

const contrasenaSchema = z
  .object({
    actual: z.string().min(1, 'Escribe tu contraseña actual'),
    nueva: z.string().min(8, 'Usa al menos 8 caracteres').max(72, 'Máximo 72 caracteres'),
    confirmar: z.string(),
  })
  .refine((d) => d.nueva === d.confirmar, { message: 'Las contraseñas no coinciden', path: ['confirmar'] })
  .refine((d) => d.nueva !== d.actual, { message: 'Debe ser distinta de la actual', path: ['nueva'] });
type ContrasenaForm = z.infer<typeof contrasenaSchema>;

const Exito: React.FC<{ mensaje: string | null }> = ({ mensaje }) =>
  mensaje ? (
    <div role="status" className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200/60 flex items-start gap-2.5 text-xs text-emerald-800">
      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
      <span>{mensaje}</span>
    </div>
  ) : null;

export const MiPerfilPage: React.FC = () => {
  const { actualizarNombre } = useAuth();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);
  const [okPerfil, setOkPerfil] = useState<string | null>(null);
  const [errorClave, setErrorClave] = useState<string | null>(null);
  const [okClave, setOkClave] = useState<string | null>(null);

  const formPerfil = useForm<PerfilForm>({
    resolver: zodResolver(perfilSchema),
    defaultValues: { nombres: '', apellidos: '', telefono: '', direccion: '', ciudad: '', departamento: '' },
  });
  const formClave = useForm<ContrasenaForm>({
    resolver: zodResolver(contrasenaSchema),
    defaultValues: { actual: '', nueva: '', confirmar: '' },
  });
  const { reset: resetPerfil } = formPerfil;

  useEffect(() => {
    let vigente = true;
    miCuentaService
      .obtenerPerfil()
      .then((p) => {
        if (!vigente) return;
        setPerfil(p);
        if (p.cliente) {
          resetPerfil({
            nombres: p.cliente.nombres,
            apellidos: p.cliente.apellidos,
            telefono: p.cliente.telefono,
            direccion: p.cliente.direccion ?? '',
            ciudad: p.cliente.ciudad ?? '',
            departamento: p.cliente.departamento ?? '',
          });
        }
      })
      .catch((e) => vigente && setErrorCarga(apiMessage(e, 'No se pudo cargar tu perfil')));
    return () => {
      vigente = false;
    };
  }, [resetPerfil]);

  const guardarPerfil = async (datos: PerfilForm) => {
    setErrorPerfil(null);
    setOkPerfil(null);
    try {
      const p = await miCuentaService.actualizarPerfil(datos);
      setPerfil(p);
      if (p.usuario.nombre) actualizarNombre(p.usuario.nombre);
      setOkPerfil('Tus datos se guardaron correctamente.');
    } catch (e) {
      setErrorPerfil(apiMessage(e, 'No se pudieron guardar tus datos'));
    }
  };

  const cambiarClave = async (datos: ContrasenaForm) => {
    setErrorClave(null);
    setOkClave(null);
    try {
      setOkClave(await miCuentaService.cambiarContrasena(datos.actual, datos.nueva));
      formClave.reset();
    } catch (e) {
      setErrorClave(apiMessage(e, 'No se pudo cambiar la contraseña'));
    }
  };

  const ep = formPerfil.formState.errors;
  const ec = formClave.formState.errors;

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Mi perfil</h1>
        <p className="text-sm text-slate-500 mt-1">Tus datos de contacto y de entrega, y tu contraseña.</p>
      </header>

      <Alert message={errorCarga} />

      {!perfil && !errorCarga && <div className="h-48 rounded-2xl bg-white border border-slate-100 animate-pulse" />}

      {perfil && (
        <section className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6" aria-labelledby="titulo-datos">
          <div className="flex items-center gap-3 mb-5">
            <UserRound className="w-5 h-5 text-slate-500" aria-hidden="true" />
            <h2 id="titulo-datos" className="text-base font-bold text-slate-900">Datos personales</h2>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Correo (con el que inicias sesión)</dt>
              <dd className="font-medium text-slate-800 break-all">{perfil.usuario.email}</dd>
            </div>
            {perfil.cliente && (
              <div>
                <dt className="text-xs text-slate-500">Documento</dt>
                <dd className="font-medium text-slate-800">
                  {perfil.cliente.tipo_documento} {perfil.cliente.numero_documento}
                </dd>
              </div>
            )}
          </dl>

          {perfil.cliente ? (
            <form onSubmit={formPerfil.handleSubmit(guardarPerfil)} noValidate>
              <Exito mensaje={okPerfil} />
              <Alert message={errorPerfil} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Campo id="nombres" etiqueta="Nombres" obligatorio error={ep.nombres?.message}>
                  <input id="nombres" autoComplete="given-name" {...formPerfil.register('nombres')} className={claseCampo(!!ep.nombres)} />
                </Campo>
                <Campo id="apellidos" etiqueta="Apellidos" obligatorio error={ep.apellidos?.message}>
                  <input id="apellidos" autoComplete="family-name" {...formPerfil.register('apellidos')} className={claseCampo(!!ep.apellidos)} />
                </Campo>
                <Campo id="telefono" etiqueta="Teléfono" obligatorio error={ep.telefono?.message}>
                  <input id="telefono" type="tel" autoComplete="tel" {...formPerfil.register('telefono')} className={claseCampo(!!ep.telefono)} />
                </Campo>
                <Campo id="direccion" etiqueta="Dirección de entrega" error={ep.direccion?.message}>
                  <input id="direccion" autoComplete="street-address" {...formPerfil.register('direccion')} className={claseCampo(!!ep.direccion)} />
                </Campo>
                <Campo id="ciudad" etiqueta="Ciudad" error={ep.ciudad?.message}>
                  <input id="ciudad" autoComplete="address-level2" {...formPerfil.register('ciudad')} className={claseCampo(!!ep.ciudad)} />
                </Campo>
                <Campo id="departamento" etiqueta="Departamento" error={ep.departamento?.message}>
                  <input id="departamento" autoComplete="address-level1" {...formPerfil.register('departamento')} className={claseCampo(!!ep.departamento)} />
                </Campo>
              </div>
              <p className="text-xs text-slate-500 mt-4">
                Los campos con <span aria-hidden="true">*</span> son obligatorios. Para cambiar tu correo o documento, escríbenos.
              </p>
              <div className="flex justify-end mt-5">
                <button
                  type="submit"
                  disabled={formPerfil.formState.isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-marca hover:bg-marca-hover text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {formPerfil.formState.isSubmitting ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-sm text-slate-500">
              Tu cuenta es del equipo de la tienda: tus datos los gestiona el administrador.
            </p>
          )}
        </section>
      )}

      {perfil && (
        <section className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6" aria-labelledby="titulo-clave">
          <div className="flex items-center gap-3 mb-5">
            <KeyRound className="w-5 h-5 text-slate-500" aria-hidden="true" />
            <h2 id="titulo-clave" className="text-base font-bold text-slate-900">Cambiar contraseña</h2>
          </div>
          <form onSubmit={formClave.handleSubmit(cambiarClave)} noValidate>
            <Exito mensaje={okClave} />
            <Alert message={errorClave} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Campo id="actual" etiqueta="Contraseña actual" obligatorio error={ec.actual?.message}>
                <input id="actual" type="password" autoComplete="current-password" {...formClave.register('actual')} className={claseCampo(!!ec.actual)} />
              </Campo>
              <Campo id="nueva" etiqueta="Nueva contraseña" obligatorio error={ec.nueva?.message} ayuda="Mínimo 8 caracteres.">
                <input id="nueva" type="password" autoComplete="new-password" {...formClave.register('nueva')} className={claseCampo(!!ec.nueva)} />
              </Campo>
              <Campo id="confirmar" etiqueta="Repite la nueva" obligatorio error={ec.confirmar?.message}>
                <input id="confirmar" type="password" autoComplete="new-password" {...formClave.register('confirmar')} className={claseCampo(!!ec.confirmar)} />
              </Campo>
            </div>
            <div className="flex justify-end mt-5">
              <button
                type="submit"
                disabled={formClave.formState.isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-marca hover:bg-marca-hover text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {formClave.formState.isSubmitting ? 'Cambiando…' : 'Cambiar contraseña'}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
};
