import { z } from "zod";
import { parcialSinDefaults } from "./parcial";
import { PRECIO_MAXIMO, estadoRegistro } from "./comunes";

export const inventarioSchema = z.object({
  productoId: z.coerce.number().int().positive("El productoId debe ser un ID válido"),
  estado: estadoRegistro.optional().default("activo"),
  precio_compra: z.coerce
    .number()
    .positive("El precio de compra debe ser mayor que 0")
    .max(PRECIO_MAXIMO, "El precio de compra excede el valor máximo permitido"),
  precio_venta: z.coerce
    .number()
    .positive("El precio de venta debe ser mayor que 0")
    .max(PRECIO_MAXIMO, "El precio de venta excede el valor máximo permitido"),
  cantidad: z.coerce.number().int("La cantidad debe ser un número entero").min(0, "La cantidad debe ser 0 o mayor"),
});

export const actualizarInventarioSchema = parcialSinDefaults(inventarioSchema);

export type CrearInventarioDTO = z.infer<typeof inventarioSchema>;
export type ActualizarInventarioDTO = z.infer<typeof actualizarInventarioSchema>;
