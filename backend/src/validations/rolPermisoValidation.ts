import { z } from "zod";

export const rolPermisoSchema = z.object({
  rolId: z.number().int().positive("El rolId debe ser un número entero positivo"),
  permisoId: z.number().int().positive("El permisoId debe ser un número entero positivo"),
});

export const actualizarRolPermisoSchema = rolPermisoSchema.partial();

export type CrearRolPermisoDTO = z.infer<typeof rolPermisoSchema>;
export type ActualizarRolPermisoDTO = z.infer<typeof actualizarRolPermisoSchema>;
