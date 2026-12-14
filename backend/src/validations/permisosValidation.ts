import { z } from "zod";
import { parcialSinDefaults } from "./parcial";
import { estadoRegistro } from "./comunes";

export const permisoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre del permiso debe tener al menos 2 caracteres")
    .max(30, "Máximo 30 caracteres")
    .regex(/^[\w\sáéíóúÁÉÍÓÚñÑüÜ\-()]+$/, "El nombre solo puede contener letras, números, espacios y guiones"),
  descripcion: z.string().trim().max(255, "Máximo 255 caracteres").optional().nullable(),
  estado: estadoRegistro.optional().default("activo"),
});

export const actualizarPermisoSchema = parcialSinDefaults(permisoSchema);

export type CrearPermisoDTO = z.infer<typeof permisoSchema>;
export type ActualizarPermisoDTO = z.infer<typeof actualizarPermisoSchema>;
