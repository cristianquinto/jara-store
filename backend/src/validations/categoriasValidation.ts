import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const categoriaSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(30, "Máximo 30 caracteres"),
  descripcion: z.string().max(255, "Máximo 255 caracteres").optional().nullable(),
  estado: z.string().max(20).optional().default("activo"),
});

export const actualizarCategoriaSchema = parcialSinDefaults(categoriaSchema);

export type CrearCategoriaDTO = z.infer<typeof categoriaSchema>;
export type ActualizarCategoriaDTO = z.infer<typeof actualizarCategoriaSchema>;
