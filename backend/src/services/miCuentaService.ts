import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";
import type { UsuarioAutenticado } from "../middlewares/authMiddleware";
import type { PerfilDTO } from "../validations/miCuentaValidation";

// Error de negocio con su código HTTP (lo traduce el controlador).
export class CuentaError extends Error {
  constructor(public status: number, mensaje: string) {
    super(mensaje);
  }
}

// Todo lo de "Mi cuenta" se busca a partir del usuario autenticado (leído de la base en authMiddleware),
// nunca a partir de un ID enviado por el navegador: así nadie puede ver ni tocar datos de otro cliente.
const clienteDe = (email: string) =>
  prisma.clientes.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: {
      id: true,
      tipo_documento: true,
      numero_documento: true,
      nombres: true,
      apellidos: true,
      email: true,
      telefono: true,
      direccion: true,
      ciudad: true,
      departamento: true,
    },
  });

export const obtenerPerfilService = async (u: UsuarioAutenticado) => {
  const usuario = await prisma.usuarios.findUnique({
    where: { id: u.id },
    select: { id: true, nombre: true, email: true, created_at: true },
  });
  return { usuario: { ...usuario, rol: u.rol }, cliente: await clienteDe(u.email) };
};

export const actualizarPerfilService = async (u: UsuarioAutenticado, data: PerfilDTO) => {
  const cliente = await clienteDe(u.email);
  await prisma.$transaction(async (tx) => {
    if (cliente) {
      await tx.clientes.update({
        where: { id: cliente.id },
        data: {
          nombres: data.nombres,
          apellidos: data.apellidos,
          telefono: data.telefono,
          direccion: data.direccion ?? null,
          ciudad: data.ciudad ?? null,
          departamento: data.departamento ?? null,
        },
      });
    }
    await tx.usuarios.update({
      where: { id: u.id },
      data: { nombre: `${data.nombres} ${data.apellidos}`.slice(0, 30) },
    });
  });
  return obtenerPerfilService(u);
};

export const cambiarContrasenaService = async (usuarioId: number, actual: string, nueva: string) => {
  const usuario = await prisma.usuarios.findUnique({
    where: { id: usuarioId },
    omit: { contrase_a: false },
  });
  if (!usuario || !(await bcrypt.compare(actual, usuario.contrase_a))) {
    throw new CuentaError(400, "La contraseña actual no es correcta");
  }
  await prisma.usuarios.update({
    where: { id: usuarioId },
    data: { contrase_a: await bcrypt.hash(nueva, 10) },
  });
};

// Solo lo que el comprador necesita ver de su compra (nada del empleado ni de costos internos).
const seleccionVenta = {
  id: true,
  fecha: true,
  metodoPago: true,
  tipoVenta: true,
  total: true,
  estado: true,
  venta_producto: {
    select: {
      cantidad: true,
      precio_unitario: true,
      subtotal: true,
      productos: { select: { id: true, nombreProducto: true, referencia: true, imagenUrl: true } },
    },
  },
} as const;

type VentaSeleccionada = {
  id: number;
  fecha: Date;
  metodoPago: string;
  tipoVenta: string;
  total: unknown;
  estado: string;
  venta_producto: {
    cantidad: number;
    precio_unitario: unknown;
    subtotal: unknown;
    productos: { id: number; nombreProducto: string; referencia: string; imagenUrl: string | null };
  }[];
};

const aRespuesta = (v: VentaSeleccionada) => ({
  id: v.id,
  folio: `VTA-${v.id}`,
  fecha: v.fecha,
  metodoPago: v.metodoPago,
  tipoVenta: v.tipoVenta,
  total: Number(v.total),
  estado: v.estado,
  items: v.venta_producto.map((l) => ({
    productoId: l.productos.id,
    nombre: l.productos.nombreProducto,
    referencia: l.productos.referencia,
    imagenUrl: l.productos.imagenUrl,
    cantidad: l.cantidad,
    precioUnitario: Number(l.precio_unitario),
    subtotal: Number(l.subtotal),
  })),
});

// Pedidos = en curso (pendientes). Compras = historial (completadas o anuladas).
const EN_CURSO = { equals: "pendiente", mode: "insensitive" } as const;

export const listarVentasPropiasService = async (u: UsuarioAutenticado, tipo: "pedidos" | "compras") => {
  const cliente = await clienteDe(u.email);
  if (!cliente) return [];
  const ventas = await prisma.ventas.findMany({
    where: {
      clientesId: cliente.id,
      ...(tipo === "pedidos" ? { estado: EN_CURSO } : { NOT: { estado: EN_CURSO } }),
    },
    select: seleccionVenta,
    orderBy: { fecha: "desc" },
  });
  return ventas.map(aRespuesta);
};

// Detalle de una compra: si no es del cliente autenticado responde "no encontrada" (no revela que existe).
export const obtenerVentaPropiaService = async (u: UsuarioAutenticado, id: number) => {
  const cliente = await clienteDe(u.email);
  const venta = cliente
    ? await prisma.ventas.findFirst({ where: { id, clientesId: cliente.id }, select: seleccionVenta })
    : null;
  if (!venta) throw new CuentaError(404, "Compra no encontrada");
  return aRespuesta(venta);
};
