import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const contabilidadSchema = z.object({
  fecha: z.coerce.date({ message: "Fecha inválida" }),
  tipo_movimiento: z.string().min(2, "Tipo de movimiento requerido").max(50, "Máximo 50 caracteres"),
  monto: z.coerce.number().positive("El monto debe ser un número positivo"),
  referenciaId: z.string().max(50, "Máximo 50 caracteres").optional().nullable(),
  ventaId: z.coerce.number().int().positive("El ventaId debe ser un ID válido").optional().nullable(),
  empleadoId: z.coerce.number().int().positive("El empleadoId debe ser un ID válido").optional().nullable(),
});

export const actualizarContabilidadSchema = parcialSinDefaults(contabilidadSchema);

export type CrearContabilidadDTO = z.infer<typeof contabilidadSchema>;
export type ActualizarContabilidadDTO = z.infer<typeof actualizarContabilidadSchema>;
