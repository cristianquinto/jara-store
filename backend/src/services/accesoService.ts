import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma";
import { JWT_SECRET } from "../config/jwt";
import { URL_SITIO } from "../config/tienda";
import { enviarEnlaceAcceso } from "./notificacionesService";
import { CuentaError } from "./miCuentaService";

// Los enlaces de acceso se firman con una clave distinta a la de las sesiones: un token de
// restablecimiento no sirve como sesión, y un token de sesión no sirve para cambiar la contraseña.
const CLAVE_ENLACES = createHash("sha256").update(`${JWT_SECRET}:enlaces-de-acceso`).digest("hex");
const PROPOSITO = "acceso";
const VIGENCIA = "30m";

// Huella de la contraseña actual: al cambiarla, la huella cambia y el enlace deja de servir (un solo uso).
const huella = (hash: string) => createHash("sha256").update(hash).digest("hex").slice(0, 16);

const ENLACE_INVALIDO = "El enlace no es válido o ya venció. Pide uno nuevo.";

/**
 * Envía al correo un enlace para crear o cambiar la contraseña. Si el correo no existe o la cuenta
 * está inactiva no hace nada: el controlador responde siempre lo mismo para no revelar qué correos existen.
 */
export async function solicitarEnlaceAccesoService(email: string): Promise<void> {
  const usuario = await prisma.usuarios.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    omit: { contrase_a: false },
  });
  if (!usuario || usuario.estado?.toLowerCase() !== "activo") return;

  const token = jwt.sign({ sub: String(usuario.id), h: huella(usuario.contrase_a), p: PROPOSITO }, CLAVE_ENLACES, {
    expiresIn: VIGENCIA,
  });
  const enlace = `${URL_SITIO}/restablecer?token=${encodeURIComponent(token)}`;

  const enviado = await enviarEnlaceAcceso({ email: usuario.email, nombre: usuario.nombre, enlace });
  if (!enviado && process.env.NODE_ENV !== "production") {
    // Solo en desarrollo y sin SMTP: el enlace se muestra en la consola para poder probar el flujo.
    console.info(`[acceso] SMTP no configurado. Enlace para ${usuario.email}: ${enlace}`);
  }
}

export async function restablecerContrasenaService(token: string, nueva: string): Promise<void> {
  let datos: jwt.JwtPayload;
  try {
    datos = jwt.verify(token, CLAVE_ENLACES) as jwt.JwtPayload;
  } catch {
    throw new CuentaError(400, ENLACE_INVALIDO);
  }
  const id = Number(datos.sub);
  if (datos.p !== PROPOSITO || !Number.isInteger(id)) throw new CuentaError(400, ENLACE_INVALIDO);

  const usuario = await prisma.usuarios.findUnique({ where: { id }, omit: { contrase_a: false } });
  if (!usuario || usuario.estado?.toLowerCase() !== "activo" || huella(usuario.contrase_a) !== datos.h) {
    throw new CuentaError(400, ENLACE_INVALIDO);
  }

  await prisma.usuarios.update({ where: { id }, data: { contrase_a: await bcrypt.hash(nueva, 10) } });
}
