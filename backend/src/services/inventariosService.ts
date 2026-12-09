import { prisma } from "../config/prisma";
import { CrearInventarioDTO, ActualizarInventarioDTO } from "../validations/inventariosValidation";

export const obtenerInventariosService = async () => {
  return prisma.inventarios.findMany({
    include: {
      productos: {
        include: {
          categorias: true,
        },
      },
    },
    orderBy: { id: "desc" },
  });
};

export const obtenerInventarioPorIdService = async (id: number) => {
  return prisma.inventarios.findUnique({
    where: { id },
    include: {
      productos: {
        include: {
          categorias: true,
        },
      },
    },
  });
};

export const obtenerInventariosPorProductoIdService = async (productoId: number) => {
  return prisma.inventarios.findMany({
    where: { productoId },
    include: {
      productos: true,
    },
    orderBy: { id: "desc" },
  });
};

export const crearInventarioService = async (data: CrearInventarioDTO) => {
  // Transacción atómica: crea el inventario y actualiza el stock del producto
  return prisma.$transaction(async (tx) => {
    const inventario = await tx.inventarios.create({
      data: {
        productoId: data.productoId,
        estado: data.estado || "activo",
        precio_compra: data.precio_compra,
        precio_venta: data.precio_venta,
        cantidad: data.cantidad,
      },
      include: {
        productos: true,
      },
    });

    // Actualiza el stock del producto sumando la nueva cantidad y actualizando precio si corresponde
    await tx.productos.update({
      where: { id: data.productoId },
      data: {
        stock: {
          increment: data.cantidad,
        },
        precio: data.precio_venta,
      },
    });

    return inventario;
  });
};

// Error de negocio con su código HTTP (lo traduce el controlador).
export class InventarioError extends Error {
  constructor(public status: number, mensaje: string) {
    super(mensaje);
  }
}

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

// Resta unidades del stock de un producto sin dejarlo negativo: si ya se vendieron, no se puede.
async function restarStock(tx: Tx, productoId: number, unidades: number) {
  if (unidades <= 0) return;
  const r = await tx.productos.updateMany({
    where: { id: productoId, stock: { gte: unidades } },
    data: { stock: { decrement: unidades } },
  });
  if (r.count === 0) {
    throw new InventarioError(
      409,
      "No se puede: parte de estas unidades ya se vendió y el stock del producto quedaría negativo."
    );
  }
}

// Editar una entrada de inventario mantiene el stock del producto cuadrado con la diferencia.
export const actualizarInventarioService = async (id: number, data: ActualizarInventarioDTO) => {
  return prisma.$transaction(async (tx) => {
    const anterior = await tx.inventarios.findUnique({ where: { id } });
    if (!anterior) throw new InventarioError(404, "Registro de inventario no encontrado");

    const productoNuevo = data.productoId ?? anterior.productoId;
    const cantidadNueva = data.cantidad ?? anterior.cantidad;

    if (productoNuevo !== anterior.productoId) {
      // Cambió de producto: las unidades salen del anterior y entran al nuevo.
      await restarStock(tx, anterior.productoId, anterior.cantidad);
      await tx.productos.update({ where: { id: productoNuevo }, data: { stock: { increment: cantidadNueva } } });
    } else {
      const diferencia = cantidadNueva - anterior.cantidad;
      if (diferencia > 0) {
        await tx.productos.update({ where: { id: productoNuevo }, data: { stock: { increment: diferencia } } });
      } else {
        await restarStock(tx, productoNuevo, -diferencia);
      }
    }

    return tx.inventarios.update({
      where: { id },
      data: {
        ...(data.productoId !== undefined && { productoId: data.productoId }),
        ...(data.estado !== undefined && { estado: data.estado }),
        ...(data.precio_compra !== undefined && { precio_compra: data.precio_compra }),
        ...(data.precio_venta !== undefined && { precio_venta: data.precio_venta }),
        ...(data.cantidad !== undefined && { cantidad: data.cantidad }),
      },
      include: {
        productos: true,
      },
    });
  });
};

// Eliminar una entrada de inventario retira sus unidades del stock (si aún no se vendieron).
export const eliminarInventarioService = async (id: number) => {
  return prisma.$transaction(async (tx) => {
    const inventario = await tx.inventarios.findUnique({ where: { id } });
    if (!inventario) throw new InventarioError(404, "Registro de inventario no encontrado");
    await restarStock(tx, inventario.productoId, inventario.cantidad);
    return tx.inventarios.delete({ where: { id } });
  });
};
