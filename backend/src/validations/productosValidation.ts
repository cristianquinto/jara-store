import { z } from "zod";
import { parcialSinDefaults } from "./parcial";
import { PRECIO_MAXIMO, descripcion, estadoRegistro } from "./comunes";

export const productoSchema = z.object({
  nombreProducto: z
    .string()
    .trim()
    .min(2, "Mínimo 2 caracteres")
    .max(60, "Máximo 60 caracteres")
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s\-.,()]+$/, "El nombre no puede contener caracteres especiales"),
  referencia: z
    .string()
    .trim()
    .min(2, "Mínimo 2 caracteres")
    .max(50, "Máximo 50 caracteres")
    .regex(/^[a-zA-Z0-9\-_./]+$/, "La referencia solo puede contener letras, números, guiones, _, . y /"),
  categoriaId: z.coerce.number().int().positive("La categoría debe ser un ID válido"),
  descripcion: descripcion(255),
  precio: z.coerce
    .number()
    .positive("El precio debe ser un número positivo")
    .max(PRECIO_MAXIMO, "El precio no puede superar 99.999.999,99"),
  stock: z.coerce
    .number()
    .int("El stock debe ser un número entero")
    .min(0, "El stock no puede ser negativo")
    .max(999_999, "El stock no puede superar 999.999")
    .optional()
    .default(0),
  estado: estadoRegistro.optional().default("activo"),
  // Solo enlaces http(s): antes se aceptaba cualquier texto (p. ej. "javascript:..."). Vacío = sin imagen.
  imagenUrl: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z
      .string()
      .trim()
      .url("URL de imagen inválida")
      .refine((v) => /^https?:\/\//i.test(v), "La imagen debe ser un enlace http o https")
      .nullable()
      .optional()
  ),
});

export const actualizarProductoSchema = parcialSinDefaults(productoSchema);

export type CrearProductoDTO = z.infer<typeof productoSchema>;
export type ActualizarProductoDTO = z.infer<typeof actualizarProductoSchema>;
