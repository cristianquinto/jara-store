import { z } from "zod";
import { parcialSinDefaults } from "./parcial";

export const productoSchema = z.object({
  nombreProducto: z.string().min(2, "Mínimo 2 caracteres").max(30, "Máximo 30 caracteres"),
  referencia: z.string().min(2, "Mínimo 2 caracteres").max(50, "Máximo 50 caracteres"),
  categoriaId: z.coerce.number().int().positive("La categoría debe ser un ID válido"),
  descripcion: z.string().max(255, "Máximo 255 caracteres").optional().nullable(),
  precio: z.coerce.number().positive("El precio debe ser un número positivo"),
  stock: z.coerce.number().int().min(0, "El stock no puede ser negativo").optional().default(0),
  estado: z.string().max(20).optional().default("activo"),
  imagenUrl: z.string().url("URL de imagen inválida").optional().nullable().or(z.string().optional().nullable()),
});

export const actualizarProductoSchema = parcialSinDefaults(productoSchema);

export type CrearProductoDTO = z.infer<typeof productoSchema>;
export type ActualizarProductoDTO = z.infer<typeof actualizarProductoSchema>;
