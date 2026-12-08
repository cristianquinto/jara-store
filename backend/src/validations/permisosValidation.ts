import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const permisoSchema = z.object({
  nombre: z.string().min(2, "El nombre del permiso debe tener al menos 2 caracteres").max(30, "Máximo 30 caracteres"),
  descripcion: z.string().max(255, "Máximo 255 caracteres").optional().nullable(),
  estado: z.string().max(20).optional().default("activo"),
});

export const actualizarPermisoSchema = parcialSinDefaults(permisoSchema);

export type CrearPermisoDTO = z.infer<typeof permisoSchema>;
export type ActualizarPermisoDTO = z.infer<typeof actualizarPermisoSchema>;
