import { z } from "zod";
import { parcialSinDefaults } from "./parcial";
import { estadoRegistro } from "./comunes";

export const rolSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre del rol debe tener al menos 2 caracteres")
    .max(30, "Máximo 30 caracteres")
    .regex(/^[\w\sáéíóúÁÉÍÓÚñÑüÜ\-()+]+$/, "El nombre solo puede contener letras, números, espacios y guiones")
    .refine((v) => (v.match(/[\d_\-()+]/g) ?? []).length <= 2, "El nombre no puede tener más de 2 números o caracteres especiales"),
  descripcion: z.string().trim().max(255, "Máximo 255 caracteres").optional().nullable(),
  estado: estadoRegistro.optional().default("activo"),
});

export const actualizarRolSchema = parcialSinDefaults(rolSchema);

export type CrearRolDTO = z.infer<typeof rolSchema>;
export type ActualizarRolDTO = z.infer<typeof actualizarRolSchema>;
