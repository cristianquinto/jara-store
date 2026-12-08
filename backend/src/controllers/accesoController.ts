import { Request, Response } from "express";
import { restablecerContrasenaService, solicitarEnlaceAccesoService } from "../services/accesoService";
import { CuentaError } from "../services/miCuentaService";
import { restablecerSchema, solicitarAccesoSchema } from "../validations/miCuentaValidation";

const RESPUESTA_GENERICA =
  "Si el correo está registrado, te enviamos un enlace para elegir tu contraseña. Revisa tu bandeja de entrada y la carpeta de spam.";

// Responde siempre lo mismo (exista o no el correo) y sin esperar al envío, para no revelar qué correos existen.
export const solicitarEnlace = (req: Request, res: Response) => {
  const r = solicitarAccesoSchema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ mensaje: "Escribe un correo válido" });
  solicitarEnlaceAccesoService(r.data.email).catch((error) => console.error("[acceso] Error al generar el enlace:", error));
  res.json({ mensaje: RESPUESTA_GENERICA });
};

export const restablecer = async (req: Request, res: Response) => {
  const r = restablecerSchema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ mensaje: r.error.issues[0]?.message ?? "Datos inválidos" });
  try {
    await restablecerContrasenaService(r.data.token, r.data.nueva);
    res.json({ mensaje: "Listo. Ya puedes iniciar sesión con tu nueva contraseña." });
  } catch (error) {
    if (error instanceof CuentaError) return res.status(error.status).json({ mensaje: error.message });
    console.error("[acceso] Error al restablecer la contraseña:", error);
    res.status(500).json({ mensaje: "No se pudo cambiar la contraseña. Inténtalo de nuevo." });
  }
};
