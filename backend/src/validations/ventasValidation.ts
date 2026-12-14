import { z } from "zod";
import { parcialSinDefaults } from "./parcial";
import { PRECIO_MAXIMO } from "./comunes";

export const METODOS_PAGO_VENTA = ["efectivo", "tarjeta", "transferencia", "credito"] as const;
export const TIPOS_VENTA = ["detal", "mayorista"] as const;
export const ESTADOS_VENTA = ["activa", "pendiente", "anulada"] as const;

export const detalleVentaItemSchema = z.object({
  productoId: z.coerce.number().int().positive("El productoId debe ser un ID válido"),
  cantidad: z.coerce.number().int("La cantidad debe ser un número entero").positive("La cantidad debe ser mayor a 0").optional().default(1),
  precioUnitario: z.coerce
    .number()
    .positive("Todos los productos deben tener un precio mayor a 0")
    .max(PRECIO_MAXIMO, "El precio unitario excede el valor máximo permitido")
    .optional(),
});

export const ventaSchema = z.object({
  empleadoId: z.coerce.number().int().positive("El empleadoId debe ser un ID válido"),
  clientesId: z.coerce.number().int().positive("Debes seleccionar un cliente"),
  fecha: z.coerce.date().optional(),
  metodoPago: z.enum(METODOS_PAGO_VENTA, { message: `Método de pago inválido. Use: ${METODOS_PAGO_VENTA.join(", ")}` }).optional().default("efectivo"),
  tipoVenta: z.enum(TIPOS_VENTA, { message: `Tipo de venta inválido. Use: ${TIPOS_VENTA.join(", ")}` }).optional().default("detal"),
  total: z.coerce.number().min(0, "El total no puede ser negativo").optional().default(0),
  estado: z.enum(ESTADOS_VENTA, { message: `Estado inválido. Use: ${ESTADOS_VENTA.join(", ")}` }).optional().default("activa"),
  productos: z.array(detalleVentaItemSchema).min(1, "Agrega al menos un producto a la venta"),
});

// Al editar, los productos siguen siendo opcionales (p. ej. un PUT que solo anula la venta).
export const actualizarVentaSchema = parcialSinDefaults(ventaSchema);

export type CrearVentaDTO = z.infer<typeof ventaSchema>;
export type ActualizarVentaDTO = z.infer<typeof actualizarVentaSchema>;
