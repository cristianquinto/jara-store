import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { prisma } from "../config/prisma";
import type { PedidoTiendaDTO } from "../validations/tiendaValidation";

/** Error de negocio con código HTTP, para que el controlador responda con el mensaje tal cual. */
export class PedidoTiendaError extends Error {
  constructor(public status: number, mensaje: string) {
    super(mensaje);
  }
}

const EMAIL_EMPLEADO_TIENDA = "tienda.online@gescom.com";

/** Hash de una contraseña aleatoria: la cuenta existe pero nadie puede iniciar sesión con ella. */
const hashAleatorio = () => bcrypt.hash(randomBytes(24).toString("hex"), 10);

async function asegurarRolCliente() {
  const rol = await prisma.roles.findFirst({
    where: { nombre: { equals: "Cliente", mode: "insensitive" } },
  });
  if (rol) return rol;
  return prisma.roles.create({
    data: { nombre: "Cliente", descripcion: "Acceso de consulta para clientes", estado: "activo" },
  });
}

/**
 * Empleado al que se asignan las ventas hechas desde la tienda en línea.
 * Se crea (junto con su usuario, sin acceso) la primera vez que se necesita.
 */
export async function asegurarEmpleadoTienda() {
  const existente = await prisma.empleados.findUnique({ where: { email: EMAIL_EMPLEADO_TIENDA } });
  if (existente) return existente;

  const usuario = await prisma.usuarios.findUnique({ where: { email: EMAIL_EMPLEADO_TIENDA } });
  if (!usuario) {
    const rol = await asegurarRolCliente();
    await prisma.usuarios.create({
      data: {
        nombre: "Tienda en línea",
        email: EMAIL_EMPLEADO_TIENDA,
        contrase_a: await hashAleatorio(),
        rolId: rol.id,
        estado: "activo",
        created_at: new Date(),
      },
    });
  }

  return prisma.empleados.create({
    data: {
      tipo_documento: "NIT",
      numero_documento: "9000000001",
      nombres: "Tienda",
      apellidos: "En línea",
      email: EMAIL_EMPLEADO_TIENDA,
      cargo: "Ventas en línea",
      salario: 0,
      telefono: "0000000",
      estado: "activo",
    },
  });
}

function agruparItems(items: PedidoTiendaDTO["items"]) {
  const porProducto = new Map<number, number>();
  for (const item of items) {
    porProducto.set(item.productoId, (porProducto.get(item.productoId) ?? 0) + item.cantidad);
  }
  return Array.from(porProducto, ([productoId, cantidad]) => ({ productoId, cantidad }));
}

export const crearPedidoTiendaService = async (data: PedidoTiendaDTO) => {
  const empleado = await asegurarEmpleadoTienda();
  if (empleado.estado.toLowerCase() !== "activo") {
    throw new PedidoTiendaError(503, "La tienda en línea no está recibiendo pedidos en este momento.");
  }
  const rolCliente = await asegurarRolCliente();
  const passwordHash = await hashAleatorio();
  const c = data.cliente;

  return prisma.$transaction(async (tx) => {
    // 1. Cliente: se reutiliza por número de documento o se crea como invitado
    let cliente = await tx.clientes.findUnique({ where: { numero_documento: c.numero_documento } });

    if (cliente) {
      if (cliente.email.toLowerCase() !== c.email) {
        throw new PedidoTiendaError(
          409,
          "Ya existe un cliente con ese número de documento y otro correo. Usa el correo con el que compraste antes."
        );
      }
      if (cliente.estado.toLowerCase() !== "activo") {
        throw new PedidoTiendaError(400, "Tu cuenta de cliente está inactiva. Contáctanos para completar tu compra.");
      }
      // Mismo documento y mismo correo: actualizamos los datos de contacto y envío
      cliente = await tx.clientes.update({
        where: { id: cliente.id },
        data: { telefono: c.telefono, direccion: c.direccion, ciudad: c.ciudad, departamento: c.departamento },
      });
    } else {
      const otroConEmail = await tx.clientes.findFirst({
        where: { email: { equals: c.email, mode: "insensitive" } },
      });
      if (otroConEmail) {
        throw new PedidoTiendaError(409, "Ese correo ya está registrado con otro número de documento.");
      }

      // clientes.email debe existir en usuarios: se crea un usuario Cliente sin contraseña conocida
      const usuario = await tx.usuarios.findFirst({
        where: { email: { equals: c.email, mode: "insensitive" } },
      });
      const emailCliente = usuario?.email ?? c.email;
      if (!usuario) {
        await tx.usuarios.create({
          data: {
            nombre: `${c.nombres} ${c.apellidos}`.slice(0, 30),
            email: c.email,
            contrase_a: passwordHash,
            rolId: rolCliente.id,
            estado: "activo",
            created_at: new Date(),
          },
        });
      }

      cliente = await tx.clientes.create({
        data: {
          tipo_documento: c.tipo_documento,
          numero_documento: c.numero_documento,
          nombres: c.nombres,
          apellidos: c.apellidos,
          email: emailCliente,
          telefono: c.telefono,
          direccion: c.direccion,
          ciudad: c.ciudad,
          departamento: c.departamento,
          estado: "activo",
        },
      });
    }

    // 2. Productos: precio tomado de la base y descuento de stock atómico
    const lineas: { productoId: number; nombre: string; cantidad: number; precioUnitario: number; subtotal: number }[] = [];
    for (const item of agruparItems(data.items)) {
      const producto = await tx.productos.findUnique({ where: { id: item.productoId } });
      if (!producto || producto.estado.toLowerCase() !== "activo") {
        throw new PedidoTiendaError(400, "Uno de los productos de tu carrito ya no está disponible. Retíralo e intenta de nuevo.");
      }

      const actualizado = await tx.productos.updateMany({
        where: { id: producto.id, stock: { gte: item.cantidad } },
        data: { stock: { decrement: item.cantidad } },
      });
      if (actualizado.count === 0) {
        throw new PedidoTiendaError(
          409,
          producto.stock > 0
            ? `Solo quedan ${producto.stock} unidades de "${producto.nombreProducto}". Ajusta la cantidad e intenta de nuevo.`
            : `"${producto.nombreProducto}" se agotó. Retíralo del carrito e intenta de nuevo.`
        );
      }

      const precioUnitario = Number(producto.precio);
      lineas.push({
        productoId: producto.id,
        nombre: producto.nombreProducto,
        cantidad: item.cantidad,
        precioUnitario,
        subtotal: Number((precioUnitario * item.cantidad).toFixed(2)),
      });
    }

    const total = Number(lineas.reduce((acc, l) => acc + l.subtotal, 0).toFixed(2));

    // 3. Venta pendiente + detalle + movimiento contable (igual que las ventas del panel)
    const venta = await tx.ventas.create({
      data: {
        empleadoId: empleado.id,
        clientesId: cliente.id,
        fecha: new Date(),
        metodoPago: data.metodoPago,
        tipoVenta: "detal",
        total,
        estado: "pendiente",
      },
    });

    await tx.venta_producto.createMany({
      data: lineas.map((l) => ({
        ventaId: venta.id,
        productoId: l.productoId,
        cantidad: l.cantidad,
        precio_unitario: l.precioUnitario,
        subtotal: l.subtotal,
      })),
    });

    const folio = `VTA-${venta.id}`;
    await tx.contabilidad.create({
      data: {
        fecha: venta.fecha,
        tipo_movimiento: "ingreso",
        monto: total,
        referenciaId: folio,
        ventaId: venta.id,
        empleadoId: empleado.id,
      },
    });

    return {
      ventaId: venta.id,
      folio,
      estado: venta.estado,
      metodoPago: venta.metodoPago,
      total,
      items: lineas,
      cliente: { nombres: cliente.nombres, email: cliente.email },
    };
  });
};
