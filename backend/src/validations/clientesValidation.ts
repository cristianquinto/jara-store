import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const clienteSchema = z.object({
  tipo_documento: z.string().min(2, "Tipo de documento requerido").max(20),
  numero_documento: z.string().min(3, "Mínimo 3 caracteres").max(10, "Máximo 10 caracteres"),
  nombres: z.string().min(2, "Mínimo 2 caracteres").max(30, "Máximo 30 caracteres"),
  apellidos: z.string().min(2, "Mínimo 2 caracteres").max(30, "Máximo 30 caracteres"),
  email: z.string().email("Correo electrónico inválido").max(100),
  telefono: z.string().min(7, "Mínimo 7 caracteres").max(17, "Máximo 17 caracteres"),
  direccion: z.string().max(200, "Máximo 200 caracteres").optional().nullable(),
  ciudad: z.string().max(50, "Máximo 50 caracteres").optional().nullable(),
  departamento: z.string().max(50, "Máximo 50 caracteres").optional().nullable(),
  estado: z.string().max(20).optional().default("activo"),
});

export const actualizarClienteSchema = parcialSinDefaults(clienteSchema);

export type CrearClienteDTO = z.infer<typeof clienteSchema>;
export type ActualizarClienteDTO = z.infer<typeof actualizarClienteSchema>;
