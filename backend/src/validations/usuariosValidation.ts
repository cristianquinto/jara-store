import { z } from "zod";

export const usuarioSchema = z.object({
  nombre: z.string().min(3, "Mínimo 3 caracteres"),
  email: z.string().email("Correo inválido"),
  contrase_a: z.string().min(6, "Mínimo 6 caracteres"),
  rolId: z.coerce.number().int().positive("El rolId debe ser un número positivo"),
});

export const actualizarUsuarioSchema = usuarioSchema.partial().omit({ contrase_a: true }).extend({
  contrase_a: z.string().min(6, "Mínimo 6 caracteres").optional(),
  estado: z.string().optional(),
});
