import { z } from "zod";
import { contrasenaSegura, estadoRegistro } from "./comunes";

export const usuarioSchema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres"),
  email: z.string().trim().toLowerCase().email("Correo inválido").max(100),
  contrase_a: contrasenaSegura,
  rolId: z.coerce.number().int().positive("El rolId debe ser un número positivo"),
});

// Al editar, una contraseña vacía significa "no cambiarla" (así la envía el panel de Usuarios).
export const actualizarUsuarioSchema = usuarioSchema.partial().omit({ contrase_a: true }).extend({
  contrase_a: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    contrasenaSegura.optional()
  ),
  estado: estadoRegistro.optional(),
});
