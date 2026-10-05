import { prisma } from "../config/prisma";
import { CrearCobranzaDTO, ActualizarCobranzaDTO } from "../validations/cobranzasValidation";

export const obtenerCobranzasService = async () => {
  return prisma.cobranzas.findMany({
    include: {
      clientes: true,
    },
    orderBy: { fecha_cobro: "desc" },
  });
};

export const obtenerCobranzaPorIdService = async (id: number) => {
  return prisma.cobranzas.findUnique({
    where: { id },
    include: {
      clientes: true,
    },
  });
};

export const obtenerCobranzasPorClienteIdService = async (clienteId: number) => {
  return prisma.cobranzas.findMany({
    where: { clienteId },
    include: {
      clientes: true,
    },
    orderBy: { fecha_cobro: "desc" },
  });
};

export const crearCobranzaService = async (data: CrearCobranzaDTO) => {
  return prisma.cobranzas.create({
    data: {
      clienteId: data.clienteId,
      fecha_ingreso: data.fecha_ingreso,
      fecha_cobro: data.fecha_cobro,
      monto: data.monto,
      metodo_pago: data.metodo_pago.trim(),
      estado: data.estado || "activo",
    },
    include: {
      clientes: true,
    },
  });
};

export const actualizarCobranzaService = async (id: number, data: ActualizarCobranzaDTO) => {
  return prisma.cobranzas.update({
    where: { id },
    data: {
      ...(data.clienteId !== undefined && { clienteId: data.clienteId }),
      ...(data.fecha_ingreso !== undefined && { fecha_ingreso: data.fecha_ingreso }),
      ...(data.fecha_cobro !== undefined && { fecha_cobro: data.fecha_cobro }),
      ...(data.monto !== undefined && { monto: data.monto }),
      ...(data.metodo_pago !== undefined && { metodo_pago: data.metodo_pago.trim() }),
      ...(data.estado !== undefined && { estado: data.estado }),
    },
    include: {
      clientes: true,
    },
  });
};

export const eliminarCobranzaService = async (id: number) => {
  return prisma.cobranzas.delete({
    where: { id },
  });
};
