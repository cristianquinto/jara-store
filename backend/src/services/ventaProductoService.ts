import { prisma } from "../config/prisma";
import { DATOS_PUBLICOS_EMPLEADO } from "./empleadosService";
import { CrearVentaProductoDTO, ActualizarVentaProductoDTO } from "../validations/ventaProductoValidation";

export const obtenerVentaProductosService = async () => {
  return prisma.venta_producto.findMany({
    include: {
      ventas: {
        include: {
          clientes: true,
          empleados: { select: DATOS_PUBLICOS_EMPLEADO },
        },
      },
      productos: {
        include: {
          categorias: true,
        },
      },
    },
    orderBy: { id: "asc" },
  });
};

export const obtenerVentaProductoPorIdService = async (id: number) => {
  return prisma.venta_producto.findUnique({
    where: { id },
    include: {
      ventas: true,
      productos: true,
    },
  });
};

export const obtenerProductosPorVentaIdService = async (ventaId: number) => {
  return prisma.venta_producto.findMany({
    where: { ventaId },
    include: {
      productos: true,
    },
  });
};

export const crearVentaProductoService = async (data: CrearVentaProductoDTO) => {
  return prisma.venta_producto.create({
    data: {
      ventaId: data.ventaId,
      productoId: data.productoId,
    },
    include: {
      ventas: true,
      productos: true,
    },
  });
};

export const actualizarVentaProductoService = async (id: number, data: ActualizarVentaProductoDTO) => {
  return prisma.venta_producto.update({
    where: { id },
    data,
    include: {
      ventas: true,
      productos: true,
    },
  });
};

export const eliminarVentaProductoService = async (id: number) => {
  return prisma.venta_producto.delete({
    where: { id },
  });
};
