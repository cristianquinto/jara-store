import { z } from "zod";

const opcional = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.string().trim().max(max, `Máximo ${max} caracteres`).nullable().optional()
  );

// Datos que el propio cliente puede cambiar. El correo (con el que inicia sesión) y el documento
// identifican la cuenta: los cambia el personal de la tienda, no el cliente.
export const perfilSchema = z.object({
  nombres: z.string().trim().min(2, "Mínimo 2 caracteres").max(30, "Máximo 30 caracteres"),
  apellidos: z.string().trim().min(2, "Mínimo 2 caracteres").max(30, "Máximo 30 caracteres"),
  telefono: z.string().trim().min(7, "Mínimo 7 caracteres").max(17, "Máximo 17 caracteres"),
  direccion: opcional(200),
  ciudad: opcional(50),
  departamento: opcional(50),
});

const contrasenaNueva = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(72, "Máximo 72 caracteres");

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
