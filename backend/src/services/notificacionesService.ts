import nodemailer, { type Transporter } from "nodemailer";
import { DATOS_TRANSFERENCIA, EMAIL_AVISOS_TIENDA, NOMBRE_TIENDA, SMTP } from "../config/tienda";
import type { PedidoTiendaDTO } from "../validations/tiendaValidation";

export interface PedidoParaAviso {
  folio: string;
  metodoPago: string;
  total: number;
  items: { nombre: string; cantidad: number; subtotal: number }[];
  cliente: PedidoTiendaDTO["cliente"];
}

const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

// Los datos del comprador vienen de un formulario público: se escapan antes de ir al HTML.
const esc = (texto: unknown) =>
  String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

let transporte: Transporter | null | undefined;
function obtenerTransporte(): Transporter | null {
  if (transporte !== undefined) return transporte;
  if (!SMTP.host || !SMTP.from) {
    console.info("[avisos] SMTP no configurado: no se enviarán correos de pedidos.");
    transporte = null;
  } else {
    transporte = nodemailer.createTransport({
      host: SMTP.host,
      port: SMTP.port,
      secure: SMTP.port === 465,
      auth: SMTP.user ? { user: SMTP.user, pass: SMTP.pass } : undefined,
    });
  }
  return transporte;
}

const tablaItems = (p: PedidoParaAviso) => `
  <table cellpadding="6" style="border-collapse:collapse;width:100%;font-size:14px">
    ${p.items
      .map(
        (i) =>
          `<tr><td style="border-bottom:1px solid #eee">${i.cantidad} × ${esc(i.nombre)}</td>` +
          `<td style="border-bottom:1px solid #eee;text-align:right">${pesos.format(i.subtotal)}</td></tr>`
      )
      .join("")}
    <tr><td><strong>Total</strong></td><td style="text-align:right"><strong>${pesos.format(p.total)}</strong></td></tr>
  </table>`;

const metodoLegible = (m: string) => (m === "transferencia" ? "Transferencia bancaria" : "Efectivo contra entrega");

export function correoParaTienda(p: PedidoParaAviso) {
  const c = p.cliente;
  return {
    subject: `Nuevo pedido ${p.folio} — ${pesos.format(p.total)}`,
    html: `
      <h2 style="margin:0 0 8px">Nuevo pedido en la tienda en línea: ${esc(p.folio)}</h2>
      <p>Pago: <strong>${metodoLegible(p.metodoPago)}</strong>. Queda <strong>pendiente</strong> en Ventas.</p>
      ${tablaItems(p)}
      <h3>Cliente</h3>
      <p>
        ${esc(c.nombres)} ${esc(c.apellidos)} (${esc(c.tipo_documento)} ${esc(c.numero_documento)})<br>
        ${esc(c.email)} · ${esc(c.telefono)}<br>
        ${esc(c.direccion)}, ${esc(c.ciudad)}, ${esc(c.departamento)}
      </p>`,
  };
}

export function correoParaComprador(p: PedidoParaAviso) {
  const t = DATOS_TRANSFERENCIA;
  const pago =
    p.metodoPago === "transferencia"
      ? t
        ? `<p>Para completar tu compra, transfiere <strong>${pesos.format(p.total)}</strong> a:</p>
           <p>${esc(t.banco)}${t.tipoCuenta ? ` · Cuenta ${esc(t.tipoCuenta)}` : ""}<br>
              N.º <strong>${esc(t.numeroCuenta)}</strong><br>
              Titular: ${esc(t.titular)}${t.documento ? ` (${esc(t.documento)})` : ""}</p>
           <p>Usa <strong>${esc(p.folio)}</strong> como referencia. Despachamos cuando confirmemos el pago.</p>`
        : `<p>Te enviaremos los datos para hacer la transferencia. Despachamos cuando confirmemos el pago.</p>`
      : `<p>Pagas en efectivo al recibir. Te contactaremos para coordinar la entrega.</p>`;

  return {
    subject: `Recibimos tu pedido ${p.folio} — ${NOMBRE_TIENDA}`,
    html: `
      <h2 style="margin:0 0 8px">¡Gracias por tu compra, ${esc(p.cliente.nombres)}!</h2>
      <p>Tu número de pedido es <strong>${esc(p.folio)}</strong>.</p>
      ${tablaItems(p)}
      ${pago}
      <p>Enviaremos tu pedido a: ${esc(p.cliente.direccion)}, ${esc(p.cliente.ciudad)}.</p>
      <p style="color:#888">${esc(NOMBRE_TIENDA)}</p>`,
  };
}

/**
 * Envía los avisos de un pedido nuevo. Nunca lanza error: si el correo falla,
 * el pedido ya quedó guardado y solo se registra el problema en la consola.
 */
export async function avisarPedidoNuevo(p: PedidoParaAviso): Promise<void> {
  const t = obtenerTransporte();
  if (!t) return;

  const envios: Promise<unknown>[] = [t.sendMail({ from: SMTP.from, to: p.cliente.email, ...correoParaComprador(p) })];
  if (EMAIL_AVISOS_TIENDA) {
    envios.push(
      t.sendMail({ from: SMTP.from, to: EMAIL_AVISOS_TIENDA, replyTo: p.cliente.email, ...correoParaTienda(p) })
    );
  }

  const resultados = await Promise.allSettled(envios);
  for (const r of resultados) {
    if (r.status === "rejected") console.error(`[avisos] No se pudo enviar un correo del pedido ${p.folio}:`, r.reason);
  }
}

export interface MensajeContacto {
  nombre: string;
  email: string;
  asunto: string;
  mensaje: string;
}

/**
 * Reenvía un mensaje del formulario de contacto al correo de la tienda.
 * Devuelve false si el correo no está configurado (SMTP o TIENDA_EMAIL_AVISOS).
 */
export async function enviarMensajeContacto(m: MensajeContacto): Promise<boolean> {
  const t = obtenerTransporte();
  if (!t || !EMAIL_AVISOS_TIENDA) return false;
  await t.sendMail({
    from: SMTP.from,
    to: EMAIL_AVISOS_TIENDA,
    replyTo: m.email,
    subject: `Contacto web: ${m.asunto}`,
    html: `
      <p><strong>${esc(m.nombre)}</strong> (${esc(m.email)}) escribió desde el formulario de contacto:</p>
      <p><strong>Asunto:</strong> ${esc(m.asunto)}</p>
      <p style="white-space:pre-wrap">${esc(m.mensaje)}</p>
      <p style="color:#888">Responde a este correo para contestarle directamente.</p>`,
  });
  return true;
}

// El formulario de contacto solo funciona si hay SMTP y un correo de destino.
export const contactoDisponible = () => Boolean(SMTP.host && SMTP.from && EMAIL_AVISOS_TIENDA);

/**
 * Envía el enlace para crear o cambiar la contraseña. Devuelve false si no hay SMTP configurado.
 */
export async function enviarEnlaceAcceso(d: { email: string; nombre: string; enlace: string }): Promise<boolean> {
  const t = obtenerTransporte();
  if (!t) return false;
  try {
    await t.sendMail({
      from: SMTP.from,
      to: d.email,
      subject: `${NOMBRE_TIENDA}: crea o cambia tu contraseña`,
      html: `
        <p>Hola, ${esc(d.nombre)}.</p>
        <p>Recibimos una solicitud para crear o cambiar la contraseña de tu cuenta en ${esc(NOMBRE_TIENDA)}.</p>
        <p><a href="${esc(d.enlace)}" style="display:inline-block;padding:10px 18px;background:#0a0a0a;color:#fff;border-radius:8px;text-decoration:none">Elegir mi contraseña</a></p>
        <p>El enlace vence en 30 minutos y sirve una sola vez.</p>
        <p style="color:#888">Si no fuiste tú, ignora este correo: tu contraseña no cambia.</p>`,
    });
    return true;
  } catch (error) {
    console.error(`[acceso] No se pudo enviar el enlace a ${d.email}:`, error);
    return false;
  }
}
