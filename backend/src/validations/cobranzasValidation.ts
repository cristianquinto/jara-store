import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const cobranzaSchema = z.object({
  clienteId: z.coerce.number().int().positive("El clienteId debe ser un ID válido"),
  fecha_ingreso: z.coerce.date({ message: "Fecha de ingreso inválida" }),
  fecha_cobro: z.coerce.date({ message: "Fecha de cobro inválida" }),
  monto: z.coerce.number().positive("El monto debe ser un número positivo"),
  metodo_pago: z.string().min(2, "Método de pago requerido").max(50, "Máximo 50 caracteres"),
  estado: z.string().max(20).optional().default("activo"),
});

export const actualizarCobranzaSchema = parcialSinDefaults(cobranzaSchema);

export type CrearCobranzaDTO = z.infer<typeof cobranzaSchema>;
export type ActualizarCobranzaDTO = z.infer<typeof actualizarCobranzaSchema>;
