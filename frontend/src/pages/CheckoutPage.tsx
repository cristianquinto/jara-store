import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  Landmark,
  Loader2,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { ImagenProducto } from '../components/tienda/ImagenProducto';
import { useCart } from '../context/CartContext';
import { formatoPrecio, tiendaService } from '../services/tiendaService';
import { apiMessage } from '../utils/http';
import type { DatosComprador, DatosTransferencia, PedidoTiendaRespuesta } from '../types/tienda';

const DATOS_GUARDADOS_KEY = 'datosComprador';

const texto = (max: number, campo: string) =>
  z.string().trim().min(1, `${campo} es requerido`).max(max, `Máximo ${max} caracteres`);

const checkoutSchema = z.object({
  tipo_documento: z.enum(['CC', 'CE', 'NIT', 'PASAPORTE']),
  numero_documento: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z]{5,10}$/, 'Entre 5 y 10 caracteres, sin puntos ni espacios'),
  nombres: texto(30, 'El nombre'),
  apellidos: texto(30, 'El apellido'),
  email: z.string().trim().toLowerCase().email('Correo inválido').max(100),
  telefono: z.string().trim().regex(/^[0-9+()\s-]{7,17}$/, 'Teléfono inválido'),
  direccion: texto(200, 'La dirección'),
  ciudad: texto(50, 'La ciudad'),
  departamento: texto(50, 'El departamento'),
  metodoPago: z.enum(['efectivo', 'transferencia'], { message: 'Elige un método de pago' }),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const VACIO: CheckoutForm = {
  tipo_documento: 'CC',
  numero_documento: '',
  nombres: '',
  apellidos: '',
  email: '',
  telefono: '',
  direccion: '',
  ciudad: '',
  departamento: '',
  metodoPago: 'efectivo',
};

function leerDatosGuardados(): CheckoutForm {
  try {
    const raw = localStorage.getItem(DATOS_GUARDADOS_KEY);
    return raw ? { ...VACIO, ...JSON.parse(raw) } : VACIO;
  } catch {
    return VACIO;
  }
}

const metodosPago = [
  {
    valor: 'efectivo' as const,
    icono: Banknote,
    titulo: 'Pago contra entrega',
    texto: 'Pagas en efectivo cuando recibes tu pedido.',
  },
  {
    valor: 'transferencia' as const,
    icono: Landmark,
    titulo: 'Transferencia bancaria',
    texto: 'Te enviamos los datos de pago por correo o WhatsApp.',
  },
];

const inputCls =
  'w-full text-sm bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none transition-colors';

const Campo: React.FC<{ label: string; error?: string; className?: string; children: React.ReactNode }> = ({
  label,
  error,
  className = '',
  children,
}) => (
  <label className={`block ${className}`}>
    <span className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</span>
    {children}
    {error && <span className="block text-xs text-rose-600 mt-1">{error}</span>}
  </label>
);

const BotonCopiar: React.FC<{ texto: string; etiqueta: string }> = ({ texto, etiqueta }) => {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    } catch {
      // Sin permiso de portapapeles: el dato sigue visible para copiarlo a mano.
    }
  };
  return (
    <button
      type="button"
      onClick={copiar}
      aria-label={`Copiar ${etiqueta}`}
      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition-colors"
    >
      {copiado ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
    </button>
  );
};

const DatosBancarios: React.FC<{ datos: DatosTransferencia; folio: string; total: number }> = ({ datos, folio, total }) => {
  const filas: { etiqueta: string; valor: string; copiable?: boolean }[] = [
    { etiqueta: 'Banco', valor: datos.banco },
    ...(datos.tipoCuenta ? [{ etiqueta: 'Tipo de cuenta', valor: datos.tipoCuenta }] : []),
    { etiqueta: 'Número de cuenta', valor: datos.numeroCuenta, copiable: true },
    { etiqueta: 'Titular', valor: datos.titular },
    ...(datos.documento ? [{ etiqueta: 'Documento', valor: datos.documento }] : []),
    { etiqueta: 'Valor a transferir', valor: formatoPrecio.format(total) },
    { etiqueta: 'Referencia', valor: folio, copiable: true },
  ];
  return (
    <div className="mt-6 text-left rounded-2xl border border-neutral-200 bg-neutral-100/60 p-5">
      <p className="flex items-center gap-2 font-semibold text-slate-900">
        <Landmark className="w-4 h-4 text-marca" />
        Datos para la transferencia
      </p>
      <dl className="mt-3 space-y-1.5 text-sm">
        {filas.map((f) => (
          <div key={f.etiqueta} className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">{f.etiqueta}</dt>
            <dd className="flex items-center gap-1 font-medium text-slate-900 text-right">
              <span className="tabular-nums">{f.valor}</span>
              {f.copiable && <BotonCopiar texto={f.valor} etiqueta={f.etiqueta.toLowerCase()} />}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

const enlaceWhatsapp = (pedido: PedidoTiendaRespuesta) => {
  const lineas = pedido.items.map((i) => `• ${i.cantidad} × ${i.nombre}`).join('\n');
  const texto =
    `Hola, acabo de hacer el pedido ${pedido.folio} por ${formatoPrecio.format(pedido.total)}.\n${lineas}\n` +
    (pedido.metodoPago === 'transferencia' ? 'Pago por transferencia.' : 'Pago contra entrega.');
  return `https://wa.me/${pedido.whatsappTienda}?text=${encodeURIComponent(texto)}`;
};

const Confirmacion: React.FC<{ pedido: PedidoTiendaRespuesta }> = ({ pedido }) => {
  const esTransferencia = pedido.metodoPago === 'transferencia';
  let mensajePago: string;
  if (!esTransferencia) {
    mensajePago = 'Pagas en efectivo al recibir. Te contactaremos para coordinar la entrega.';
  } else if (pedido.datosTransferencia) {
    mensajePago = `Usa ${pedido.folio} como referencia de la transferencia. Despachamos cuando confirmemos el pago.`;
  } else {
    mensajePago = `Te contactaremos a ${pedido.cliente.email} con los datos para hacer la transferencia. Despachamos cuando confirmemos el pago.`;
  }

  return (
    <div className="max-w-xl mx-auto text-center bg-white rounded-3xl border border-stone-100 shadow-sm px-8 py-12">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
        <CheckCircle2 className="w-8 h-8" />
      </div>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900">¡Pedido recibido!</h1>
      <p className="mt-3 text-slate-600">
        Gracias, {pedido.cliente.nombres}. Tu número de pedido es{' '}
        <span className="font-bold text-slate-900">{pedido.folio}</span>.
      </p>

      <div className="mt-8 text-left bg-stone-50 rounded-2xl p-5 space-y-2 text-sm">
        {pedido.items.map((item) => (
          <div key={item.productoId} className="flex justify-between gap-4">
            <span className="text-slate-600">
              {item.cantidad} × {item.nombre}
            </span>
            <span className="font-medium text-slate-900 tabular-nums">{formatoPrecio.format(item.subtotal)}</span>
          </div>
        ))}
        <div className="flex justify-between pt-3 mt-3 border-t border-stone-200">
          <span className="font-semibold text-slate-900">Total</span>
          <span className="font-extrabold text-slate-900 tabular-nums">{formatoPrecio.format(pedido.total)}</span>
        </div>
      </div>

      {esTransferencia && pedido.datosTransferencia && (
        <DatosBancarios datos={pedido.datosTransferencia} folio={pedido.folio} total={pedido.total} />
      )}

      <p className="mt-6 text-sm text-slate-600">{mensajePago}</p>

      <p className="mt-4 text-sm text-slate-600">
        Para seguir el estado de tu pedido,{' '}
        <Link
          to={`/recuperar?email=${encodeURIComponent(pedido.cliente.email)}`}
          className="font-semibold text-slate-900 underline underline-offset-4"
        >
          crea tu contraseña
        </Link>{' '}
        y entra a <span className="font-semibold">Mis pedidos</span>.
      </p>

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
        {pedido.whatsappTienda && (
          <a
            href={enlaceWhatsapp(pedido)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white font-semibold transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Enviar pedido por WhatsApp
          </a>
        )}
        <Link
          to="/"
          className={
            pedido.whatsappTienda
              ? 'inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-slate-800 font-semibold transition-colors'
              : 'inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-marca hover:bg-marca-hover text-white font-semibold transition-colors'
          }
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { items, subtotal, totalItems, quitar, vaciar } = useCart();
  const [pedido, setPedido] = useState<PedidoTiendaRespuesta | null>(null);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof checkoutSchema>, unknown, CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: leerDatosGuardados(),
  });

  const metodoSeleccionado = useWatch({ control, name: 'metodoPago' });
  const itemsDemo = items.filter((i) => i.origen === 'demo');
  const hayDemo = itemsDemo.length > 0;

  const onSubmit = async ({ metodoPago, ...cliente }: CheckoutForm) => {
    setErrorEnvio(null);
    try {
      const respuesta = await tiendaService.crearPedido({
        cliente: cliente as DatosComprador,
        metodoPago,
        items: items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
      });
      localStorage.setItem(DATOS_GUARDADOS_KEY, JSON.stringify({ ...cliente, metodoPago }));
      vaciar();
      setPedido(respuesta);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setErrorEnvio(apiMessage(error, 'No pudimos registrar tu pedido. Intenta de nuevo.'));
    }
  };

  let contenido: React.ReactNode;

  if (pedido) {
    contenido = <Confirmacion pedido={pedido} />;
  } else if (items.length === 0) {
    contenido = (
      <div className="max-w-md mx-auto text-center py-16">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-neutral-100 text-marca flex items-center justify-center">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Tu carrito está vacío</h1>
        <p className="mt-2 text-slate-500">Agrega prendas de la colección para hacer tu pedido.</p>
        <a
          href="/#coleccion"
          className="mt-6 inline-flex px-6 py-3 rounded-xl bg-marca hover:bg-marca-hover text-white text-sm font-semibold transition-colors"
        >
          Ver colección
        </a>
      </div>
    );
  } else {
    contenido = (
      <>
        <a href="/#coleccion" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" />
          Seguir comprando
        </a>
        <h1 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">Finalizar compra</h1>
        <p className="mt-2 text-slate-500">No necesitas crear una cuenta. Solo completa tus datos de envío.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-10 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10 items-start">
          <div className="space-y-8">
            {/* Datos personales */}
            <fieldset className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
              <legend className="sr-only">Tus datos</legend>
              <h2 className="text-lg font-bold text-slate-900 mb-5">1. Tus datos</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Campo label="Tipo de documento" error={errors.tipo_documento?.message}>
                  <select {...register('tipo_documento')} className={inputCls}>
                    <option value="CC">Cédula de ciudadanía</option>
                    <option value="CE">Cédula de extranjería</option>
                    <option value="PASAPORTE">Pasaporte</option>
                    <option value="NIT">NIT</option>
                  </select>
                </Campo>
                <Campo label="Número de documento" error={errors.numero_documento?.message}>
                  <input {...register('numero_documento')} inputMode="numeric" autoComplete="off" className={inputCls} />
                </Campo>
                <Campo label="Nombres" error={errors.nombres?.message}>
                  <input {...register('nombres')} autoComplete="given-name" className={inputCls} />
                </Campo>
                <Campo label="Apellidos" error={errors.apellidos?.message}>
                  <input {...register('apellidos')} autoComplete="family-name" className={inputCls} />
                </Campo>
                <Campo label="Correo electrónico" error={errors.email?.message}>
                  <input type="email" {...register('email')} autoComplete="email" className={inputCls} />
                </Campo>
                <Campo label="Teléfono / WhatsApp" error={errors.telefono?.message}>
                  <input type="tel" {...register('telefono')} autoComplete="tel" className={inputCls} />
                </Campo>
              </div>
            </fieldset>

            {/* Envío */}
            <fieldset className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
              <legend className="sr-only">Envío</legend>
              <h2 className="text-lg font-bold text-slate-900 mb-5">2. Dirección de envío</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Campo label="Dirección" error={errors.direccion?.message} className="sm:col-span-2">
                  <input
                    {...register('direccion')}
                    autoComplete="street-address"
                    placeholder="Calle, número, apartamento, barrio"
                    className={inputCls}
                  />
                </Campo>
                <Campo label="Ciudad" error={errors.ciudad?.message}>
                  <input {...register('ciudad')} autoComplete="address-level2" className={inputCls} />
                </Campo>
                <Campo label="Departamento" error={errors.departamento?.message}>
                  <input {...register('departamento')} autoComplete="address-level1" className={inputCls} />
                </Campo>
              </div>
            </fieldset>

            {/* Pago */}
            <fieldset className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
              <legend className="sr-only">Método de pago</legend>
              <h2 className="text-lg font-bold text-slate-900 mb-5">3. Método de pago</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {metodosPago.map(({ valor, icono: Icono, titulo, texto: descripcion }) => {
                  const activo = metodoSeleccionado === valor;
                  return (
                    <label
                      key={valor}
                      className={`relative flex gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                        activo ? 'border-marca bg-neutral-100/50' : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <input type="radio" value={valor} {...register('metodoPago')} className="sr-only" />
                      <Icono className={`w-5 h-5 shrink-0 mt-0.5 ${activo ? 'text-marca' : 'text-slate-400'}`} />
                      <span>
                        <span className="block text-sm font-semibold text-slate-900">{titulo}</span>
                        <span className="block text-xs text-slate-500 mt-0.5">{descripcion}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.metodoPago && <p className="text-xs text-rose-600 mt-2">{errors.metodoPago.message}</p>}
            </fieldset>
          </div>

          {/* Resumen */}
          <aside className="lg:sticky lg:top-28 bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-900">Resumen del pedido</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
            </p>

            <ul className="mt-5 space-y-4 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.clave} className="flex gap-3">
                  <div className="relative shrink-0">
                    <ImagenProducto src={item.imagen} alt={item.nombre} className="w-14 h-16 rounded-lg" iconClassName="w-6 h-6" />
                    <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center">
                      {item.cantidad}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 leading-snug">{item.nombre}</p>
                    {item.origen === 'demo' && <p className="text-[11px] text-amber-700">Producto de muestra</p>}
                  </div>
                  <span className="text-sm font-semibold text-slate-900 tabular-nums">
                    {formatoPrecio.format(item.precio * item.cantidad)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 pt-5 border-t border-stone-100 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-medium tabular-nums">{formatoPrecio.format(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Envío</span>
                <span className="text-slate-500">Por confirmar</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-stone-100">
                <span className="font-semibold text-slate-900">Total</span>
                <span className="text-xl font-extrabold text-slate-900 tabular-nums">{formatoPrecio.format(subtotal)}</span>
              </div>
            </div>

            {hayDemo && (
              <div className="mt-5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5">
                <p className="flex items-start gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Tu carrito tiene productos de muestra que no se pueden comprar.
                </p>
                <button
                  type="button"
                  onClick={() => itemsDemo.forEach((i) => quitar(i.clave))}
                  className="mt-2 font-semibold underline hover:no-underline"
                >
                  Quitar productos de muestra
                </button>
              </div>
            )}

            {errorEnvio && (
              <p role="alert" className="mt-5 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2.5">
                {errorEnvio}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || hayDemo}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-marca hover:bg-marca-hover text-white font-semibold shadow-sm hover:shadow-md transition-all disabled:bg-stone-300 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? 'Enviando pedido…' : 'Confirmar pedido'}
            </button>
            <p className="mt-3 text-[11px] text-slate-400 text-center">
              Al confirmar aceptas que te contactemos para coordinar el pago y la entrega.
            </p>
          </aside>
        </form>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans text-slate-900">
      <PublicNavbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 md:py-16">{contenido}</main>
      <PublicFooter />
    </div>
  );
};
