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

export const actualizarInventarioService = async (id: number, data: ActualizarInventarioDTO) => {
  return prisma.inventarios.update({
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
};

export const eliminarInventarioService = async (id: number) => {
  return prisma.inventarios.delete({
    where: { id },
  });
};
