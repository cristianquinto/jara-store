import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const inventarioSchema = z.object({
  productoId: z.coerce.number().int().positive("El productoId debe ser un ID válido"),
  estado: z.string().max(20).optional().default("activo"),
  precio_compra: z.coerce.number().positive("El precio de compra debe ser mayor que 0"),
  precio_venta: z.coerce.number().positive("El precio de venta debe ser mayor que 0"),
  cantidad: z.coerce.number().int().min(0, "La cantidad debe ser 0 o mayor"),
});

export const actualizarInventarioSchema = parcialSinDefaults(inventarioSchema);

export type CrearInventarioDTO = z.infer<typeof inventarioSchema>;
export type ActualizarInventarioDTO = z.infer<typeof actualizarInventarioSchema>;
