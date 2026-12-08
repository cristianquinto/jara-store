import { z } from "zod";

export const contactoSchema = z.object({
  nombre: z.string().trim().min(2, "Ingresa tu nombre").max(80),
  email: z.string().trim().toLowerCase().email("Correo inválido").max(100),
  asunto: z.string().trim().min(4, "Indica un asunto").max(120),
  mensaje: z.string().trim().min(10, "El mensaje debe tener al menos 10 caracteres").max(3000),
});
