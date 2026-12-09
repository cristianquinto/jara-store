import { Request, Response } from "express";
import { contactoSchema } from "../validations/contactoValidation";
import { enviarMensajeContacto } from "../services/notificacionesService";

export const enviarContacto = async (req: Request, res: Response) => {
  const resultado = contactoSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Revisa los datos del mensaje", errores: resultado.error.issues });
  }

  try {
    const enviado = await enviarMensajeContacto(resultado.data);
    if (!enviado) {
      return res.status(503).json({
        mensaje: "El formulario no está disponible en este momento. Escríbenos por WhatsApp o por correo.",
      });
    }
    res.status(202).json({ mensaje: "Mensaje enviado" });
  } catch (error) {
    console.error("[contacto] No se pudo enviar el mensaje:", error);
    res.status(502).json({ mensaje: "No pudimos enviar tu mensaje. Intenta de nuevo en unos minutos." });
  }
};
