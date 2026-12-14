import { z } from "zod";
import { contrasenaSegura, lugarOpcional, nombrePersona, telefono } from "./comunes";

const opcional = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.string().trim().max(max, `Máximo ${max} caracteres`).nullable().optional()
  );

// Datos que el propio cliente puede cambiar. El correo (con el que inicia sesión) y el documento
// identifican la cuenta: los cambia el personal de la tienda, no el cliente.
export const perfilSchema = z.object({
  nombres: nombrePersona("Nombres"),
  apellidos: nombrePersona("Apellidos"),
  telefono,
  direccion: opcional(200),
  ciudad: lugarOpcional(50, "Ciudad"),
  departamento: lugarOpcional(50, "Departamento"),
});

const contrasenaNueva = contrasenaSegura;

export const cambioContrasenaSchema = z
  .object({
    actual: z.string().min(1, "Escribe tu contraseña actual"),
    nueva: contrasenaNueva,
  })
  .refine((d) => d.actual !== d.nueva, { message: "La nueva contraseña debe ser distinta de la actual", path: ["nueva"] });

export const solicitarAccesoSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido").max(100),
});

export const restablecerSchema = z.object({
  token: z.string().min(20, "Enlace inválido").max(2000),
  nueva: contrasenaNueva,
});

export type PerfilDTO = z.infer<typeof perfilSchema>;
