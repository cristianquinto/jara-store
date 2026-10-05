import { prisma } from "../config/prisma";
import { CrearProductoDTO, ActualizarProductoDTO } from "../validations/productosValidation";

export const obtenerProductosService = async () => {
  return prisma.productos.findMany({
    include: {
      categorias: true,
      _count: {
        select: {
          inventarios: true,
          venta_producto: true,
        },
      },
    },
    orderBy: { id: "asc" },
  });
};

export const obtenerProductoPorIdService = async (id: number) => {
  return prisma.productos.findUnique({
    where: { id },
    include: {
      categorias: true,
      inventarios: {
        orderBy: { id: "desc" },
        take: 5,
      },
    },
  });
};

export const obtenerProductoPorReferenciaService = async (referencia: string) => {
  return prisma.productos.findUnique({
    where: { referencia },
    include: {
      categorias: true,
    },
  });
};

export const crearProductoService = async (data: CrearProductoDTO) => {
  return prisma.productos.create({
    data: {
      nombreProducto: data.nombreProducto.trim(),
      referencia: data.referencia.trim(),
      categoriaId: data.categoriaId,
      descripcion: data.descripcion?.trim() || null,
      precio: data.precio,
      stock: data.stock ?? 0,
      estado: data.estado || "activo",
      imagenUrl: data.imagenUrl?.trim() || null,
    },
    include: {
      categorias: true,
    },
  });
};

export const actualizarProductoService = async (id: number, data: ActualizarProductoDTO) => {
  return prisma.productos.update({
    where: { id },
    data: {
      ...(data.nombreProducto !== undefined && { nombreProducto: data.nombreProducto.trim() }),
      ...(data.referencia !== undefined && { referencia: data.referencia.trim() }),
      ...(data.categoriaId !== undefined && { categoriaId: data.categoriaId }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion?.trim() || null }),
      ...(data.precio !== undefined && { precio: data.precio }),
      ...(data.stock !== undefined && { stock: data.stock }),
      ...(data.estado !== undefined && { estado: data.estado }),
      ...(data.imagenUrl !== undefined && { imagenUrl: data.imagenUrl?.trim() || null }),
    },
    include: {
      categorias: true,
    },
  });
};

export const eliminarProductoService = async (id: number) => {
  return prisma.productos.delete({
    where: { id },
  });
};
