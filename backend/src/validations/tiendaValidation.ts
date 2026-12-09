import { z } from "zod";

const texto = (max: number, campo: string) =>
  z.string().trim().min(1, `${campo} es requerido`).max(max, `${campo}: máximo ${max} caracteres`);

export const TIPOS_DOCUMENTO = ["CC", "CE", "NIT", "PASAPORTE"] as const;
export const METODOS_PAGO_TIENDA = ["efectivo", "transferencia"] as const;

export const pedidoTiendaSchema = z.object({
  cliente: z.object({
    tipo_documento: z.enum(TIPOS_DOCUMENTO, { message: "Tipo de documento inválido" }),
    numero_documento: z
      .string()
      .trim()
      .regex(/^[0-9A-Za-z]{5,10}$/, "El documento debe tener entre 5 y 10 caracteres, sin puntos ni espacios"),
    nombres: texto(30, "Nombres"),
    apellidos: texto(30, "Apellidos"),
    email: z.string().trim().toLowerCase().email("Correo inválido").max(100),
    telefono: z.string().trim().regex(/^[0-9+()\s-]{7,17}$/, "Teléfono inválido"),
    direccion: texto(200, "Dirección"),
    ciudad: texto(50, "Ciudad"),
    departamento: texto(50, "Departamento"),
  }),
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
