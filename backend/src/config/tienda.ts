import "dotenv/config";

const env = (nombre: string) => process.env[nombre]?.trim() || undefined;

export interface DatosTransferencia {
  banco: string;
  tipoCuenta?: string;
  numeroCuenta: string;
  titular: string;
  documento?: string;
}

export const NOMBRE_TIENDA = env("TIENDA_NOMBRE") ?? "The Strip Store";

// Datos públicos de contacto (se muestran en la web solo si están definidos).
export const EMAIL_CONTACTO = env("TIENDA_EMAIL_CONTACTO");
export const TELEFONO_TIENDA = env("TIENDA_TELEFONO");
export const CIUDAD_TIENDA = env("TIENDA_CIUDAD");
export const HORARIO_TIENDA = env("TIENDA_HORARIO");

// Número de WhatsApp de la tienda en formato internacional, solo dígitos (ej. 573001234567).
export const WHATSAPP_TIENDA = env("TIENDA_WHATSAPP")?.replace(/\D/g, "") || undefined;

const banco = env("TIENDA_TRANSFERENCIA_BANCO");
const numeroCuenta = env("TIENDA_TRANSFERENCIA_NUMERO");
const titular = env("TIENDA_TRANSFERENCIA_TITULAR");

// Solo se muestran si están los datos mínimos (banco, número y titular).
export const DATOS_TRANSFERENCIA: DatosTransferencia | undefined =
  banco && numeroCuenta && titular
    ? {
        banco,
        tipoCuenta: env("TIENDA_TRANSFERENCIA_TIPO_CUENTA"),
        numeroCuenta,
        titular,
        documento: env("TIENDA_TRANSFERENCIA_DOCUMENTO"),
      }
    : undefined;

// Correos: si falta SMTP_HOST no se envía nada (el pedido se crea igual).
export const SMTP = {
  host: env("SMTP_HOST"),
  port: Number(env("SMTP_PORT") ?? 587),
  user: env("SMTP_USER"),
  pass: env("SMTP_PASS"),
  from: env("SMTP_FROM") ?? env("SMTP_USER"),
};

// Correo donde la tienda recibe el aviso de cada pedido nuevo.
export const EMAIL_AVISOS_TIENDA = env("TIENDA_EMAIL_AVISOS");

// Dirección pública del sitio (frontend): se usa en los enlaces que se envían por correo.
export const URL_SITIO = (env("FRONTEND_URL") ?? "http://localhost:5173").replace(/\/+$/, "");
