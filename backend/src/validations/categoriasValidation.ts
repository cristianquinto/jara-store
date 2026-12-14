import { z } from "zod";
import { parcialSinDefaults } from "./parcial";
import { descripcion, estadoRegistro } from "./comunes";

export const categoriaSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(30, "Máximo 30 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s\-.,()]+$/, "El nombre no puede contener caracteres especiales como $, %, @, #, &, *")
    .refine((v) => (v.match(/[0-9]/g) ?? []).length <= 2, "El nombre no puede contener más de 2 números")
    .refine((v) => (v.match(/[-.,()]/g) ?? []).length <= 1, "El nombre no puede contener más de 1 carácter especial (-, ., ,, paréntesis)"),
  descripcion: descripcion(255),
  estado: estadoRegistro.optional().default("activo"),
});

export const actualizarCategoriaSchema = parcialSinDefaults(categoriaSchema);

export type CrearCategoriaDTO = z.infer<typeof categoriaSchema>;
export type ActualizarCategoriaDTO = z.infer<typeof actualizarCategoriaSchema>;
