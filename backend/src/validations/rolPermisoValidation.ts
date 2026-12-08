import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const rolPermisoSchema = z.object({
  rolId: z.number().int().positive("El rolId debe ser un número entero positivo"),
  permisoId: z.number().int().positive("El permisoId debe ser un número entero positivo"),
});

export const actualizarRolPermisoSchema = parcialSinDefaults(rolPermisoSchema);

export type CrearRolPermisoDTO = z.infer<typeof rolPermisoSchema>;
export type ActualizarRolPermisoDTO = z.infer<typeof actualizarRolPermisoSchema>;
