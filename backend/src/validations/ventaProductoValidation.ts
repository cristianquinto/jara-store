import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const ventaProductoSchema = z.object({
  ventaId: z.number().int().positive("El ventaId debe ser un ID válido"),
  productoId: z.number().int().positive("El productoId debe ser un ID válido"),
});

export const actualizarVentaProductoSchema = parcialSinDefaults(ventaProductoSchema);

export type CrearVentaProductoDTO = z.infer<typeof ventaProductoSchema>;
export type ActualizarVentaProductoDTO = z.infer<typeof actualizarVentaProductoSchema>;
