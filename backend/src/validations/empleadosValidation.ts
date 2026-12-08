import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const empleadoSchema = z.object({
  tipo_documento: z.string().min(2, "Tipo de documento requerido").max(20),
  numero_documento: z.string().min(3, "Mínimo 3 caracteres").max(10, "Máximo 10 caracteres"),
  nombres: z.string().min(2, "Mínimo 2 caracteres").max(30, "Máximo 30 caracteres"),
  apellidos: z.string().min(2, "Mínimo 2 caracteres").max(30, "Máximo 30 caracteres"),
  email: z.string().email("Correo electrónico inválido").max(100),
  cargo: z.string().min(2, "Cargo requerido").max(30, "Máximo 30 caracteres"),
  salario: z.coerce.number().positive("El salario debe ser mayor que 0"),
  telefono: z.string().min(7, "Mínimo 7 caracteres").max(17, "Máximo 17 caracteres"),
  direccion: z.string().max(200, "Máximo 200 caracteres").optional().nullable(),
  ciudad: z.string().max(50, "Máximo 50 caracteres").optional().nullable(),
  departamento: z.string().max(50, "Máximo 50 caracteres").optional().nullable(),
  estado: z.string().max(20).optional().default("activo"),
});

export const actualizarEmpleadoSchema = parcialSinDefaults(empleadoSchema);

export type CrearEmpleadoDTO = z.infer<typeof empleadoSchema>;
export type ActualizarEmpleadoDTO = z.infer<typeof actualizarEmpleadoSchema>;
