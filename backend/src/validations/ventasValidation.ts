import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const detalleVentaItemSchema = z.object({
  productoId: z.coerce.number().int().positive("El productoId debe ser un ID válido"),
  cantidad: z.coerce.number().int().positive("La cantidad debe ser mayor a 0").optional().default(1),
  precioUnitario: z.coerce.number().min(0).optional(),
});

export const ventaSchema = z.object({
  empleadoId: z.coerce.number().int().positive("El empleadoId debe ser un ID válido"),
  clientesId: z.coerce.number().int().positive("El clientesId debe ser un ID válido"),
  fecha: z.coerce.date().optional(),
  metodoPago: z.string().max(50).optional().default("efectivo"),
  tipoVenta: z.string().max(50).optional().default("detal"),
  total: z.coerce.number().min(0, "El total no puede ser negativo").optional().default(0),
  estado: z.string().max(20).optional().default("activa"),
  productos: z.array(detalleVentaItemSchema).optional(),
});

export const actualizarVentaSchema = parcialSinDefaults(ventaSchema);

export type CrearVentaDTO = z.infer<typeof ventaSchema>;
export type ActualizarVentaDTO = z.infer<typeof actualizarVentaSchema>;
