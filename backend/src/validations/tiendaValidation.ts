import { z } from "zod";
import { TIPOS_DOCUMENTO, lugarRequerido, nombrePersona, revisarDocumentoPorTipo, telefono } from "./comunes";

const texto = (max: number, campo: string) =>
  z.string().trim().min(1, `${campo} es requerido`).max(max, `${campo}: máximo ${max} caracteres`);

export { TIPOS_DOCUMENTO };
export const METODOS_PAGO_TIENDA = ["efectivo", "transferencia"] as const;

export const pedidoTiendaSchema = z.object({
  cliente: z.object({
    tipo_documento: z.enum(TIPOS_DOCUMENTO, { message: "Tipo de documento inválido" }),
    numero_documento: z
      .string()
      .trim()
      .regex(/^[0-9A-Za-z]{5,10}$/, "El documento debe tener entre 5 y 10 caracteres, sin puntos ni espacios"),
    nombres: nombrePersona("Nombres"),
    apellidos: nombrePersona("Apellidos"),
    email: z.string().trim().toLowerCase().email("Correo inválido").max(100),
    telefono,
    direccion: texto(200, "Dirección"),
    ciudad: lugarRequerido(50, "Ciudad"),
    departamento: lugarRequerido(50, "Departamento"),
  }).superRefine(revisarDocumentoPorTipo),
  metodoPago: z.enum(METODOS_PAGO_TIENDA, { message: "Método de pago inválido" }),
  items: z
    .array(
      z.object({
        productoId: z.coerce.number().int().positive("Producto inválido"),
        cantidad: z.coerce.number().int().min(1, "La cantidad mínima es 1").max(99, "Máximo 99 unidades por producto"),
      })
    )
    .min(1, "El carrito está vacío")
    .max(50, "Demasiados productos en un solo pedido"),
});

export type PedidoTiendaDTO = z.infer<typeof pedidoTiendaSchema>;
