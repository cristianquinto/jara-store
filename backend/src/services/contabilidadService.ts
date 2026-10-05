import { prisma } from "../config/prisma";
import { CrearContabilidadDTO, ActualizarContabilidadDTO } from "../validations/contabilidadValidation";

export const obtenerContabilidadService = async () => {
  return prisma.contabilidad.findMany({
    include: {
      ventas: {
        include: {
          clientes: true,
        },
      },
      empleados: true,
    },
    orderBy: { fecha: "desc" },
  });
};

export const obtenerContabilidadPorIdService = async (id: number) => {
  return prisma.contabilidad.findUnique({
    where: { id },
    include: {
      ventas: {
        include: {
          clientes: true,
          venta_producto: {
            include: {
              productos: true,
            },
          },
        },
      },
      empleados: true,
    },
  });
};

export const obtenerContabilidadPorVentaIdService = async (ventaId: number) => {
  return prisma.contabilidad.findMany({
    where: { ventaId },
    include: {
      empleados: true,
    },
  });
};

export const crearContabilidadService = async (data: CrearContabilidadDTO) => {
  return prisma.contabilidad.create({
    data: {
      fecha: data.fecha,
      tipo_movimiento: data.tipo_movimiento.trim(),
      monto: data.monto,
      referenciaId: data.referenciaId?.trim() || null,
      ventaId: data.ventaId ?? null,
      empleadoId: data.empleadoId ?? null,
    },
    include: {
      ventas: true,
      empleados: true,
    },
  });
};

export const actualizarContabilidadService = async (id: number, data: ActualizarContabilidadDTO) => {
  return prisma.contabilidad.update({
    where: { id },
    data: {
      ...(data.fecha !== undefined && { fecha: data.fecha }),
      ...(data.tipo_movimiento !== undefined && { tipo_movimiento: data.tipo_movimiento.trim() }),
      ...(data.monto !== undefined && { monto: data.monto }),
      ...(data.referenciaId !== undefined && { referenciaId: data.referenciaId?.trim() || null }),
      ...(data.ventaId !== undefined && { ventaId: data.ventaId }),
      ...(data.empleadoId !== undefined && { empleadoId: data.empleadoId }),
    },
    include: {
      ventas: true,
      empleados: true,
    },
  });
};

export const eliminarContabilidadService = async (id: number) => {
  return prisma.contabilidad.delete({
    where: { id },
  });
};
