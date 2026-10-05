import { prisma } from "../config/prisma";
import { CrearVentaDTO, ActualizarVentaDTO } from "../validations/ventasValidation";

export const obtenerVentasService = async () => {
  return prisma.ventas.findMany({
    include: {
      clientes: true,
      empleados: true,
      venta_producto: {
        include: {
          productos: true,
        },
      },
      contabilidad: true,
    },
    orderBy: { fecha: "desc" },
  });
};

export const obtenerVentaPorIdService = async (id: number) => {
  return prisma.ventas.findUnique({
    where: { id },
    include: {
      clientes: true,
      empleados: true,
      venta_producto: {
        include: {
          productos: true,
        },
      },
      contabilidad: true,
    },
  });
};

function mergeLineItems(
  productos: NonNullable<CrearVentaDTO["productos"]>
): { productoId: number; cantidad: number; precioUnitario?: number }[] {
  const merged = new Map<number, { cantidad: number; precioUnitario?: number }>();
  for (const item of productos) {
    const prev = merged.get(item.productoId) || { cantidad: 0, precioUnitario: item.precioUnitario };
    prev.cantidad += item.cantidad ?? 1;
    if (item.precioUnitario !== undefined) prev.precioUnitario = item.precioUnitario;
    merged.set(item.productoId, prev);
  }
  return Array.from(merged.entries()).map(([productoId, value]) => ({
    productoId,
    cantidad: value.cantidad,
    precioUnitario: value.precioUnitario,
  }));
}

export const crearVentaService = async (data: CrearVentaDTO) => {
  return prisma.$transaction(async (tx) => {
    const lineas = data.productos && data.productos.length > 0 ? mergeLineItems(data.productos) : [];
    let totalCalculado = data.total ?? 0;

    if (lineas.length > 0 && totalCalculado === 0) {
      for (const item of lineas) {
        const prod = await tx.productos.findUnique({ where: { id: item.productoId } });
        const unit = item.precioUnitario ?? Number(prod?.precio ?? 0);
        totalCalculado += unit * item.cantidad;
      }
    }

    const venta = await tx.ventas.create({
      data: {
        empleadoId: data.empleadoId,
        clientesId: data.clientesId,
        fecha: data.fecha || new Date(),
        metodoPago: data.metodoPago || "efectivo",
        tipoVenta: data.tipoVenta || "detal",
        total: totalCalculado,
        estado: data.estado || "activa",
      },
    });

    for (const item of lineas) {
      const prod = await tx.productos.findUnique({ where: { id: item.productoId } });
      const unit = item.precioUnitario ?? Number(prod?.precio ?? 0);
      const subtotal = Number((unit * item.cantidad).toFixed(2));

      await tx.venta_producto.create({
        data: {
          ventaId: venta.id,
          productoId: item.productoId,
          cantidad: item.cantidad,
          precio_unitario: unit,
          subtotal,
        },
      });

      await tx.productos.update({
        where: { id: item.productoId },
        data: {
          stock: {
            decrement: item.cantidad,
          },
        },
      });
    }

    const folio = `VTA-${venta.id}`;
    await tx.contabilidad.create({
      data: {
        fecha: venta.fecha,
        tipo_movimiento: "ingreso",
        monto: totalCalculado,
        referenciaId: folio,
        ventaId: venta.id,
        empleadoId: venta.empleadoId,
      },
    });

    return tx.ventas.findUnique({
      where: { id: venta.id },
      include: {
        clientes: true,
        empleados: true,
        venta_producto: {
          include: {
            productos: true,
          },
        },
      },
    });
  });
};

export const actualizarVentaService = async (id: number, data: ActualizarVentaDTO) => {
  return prisma.ventas.update({
    where: { id },
    data: {
      ...(data.empleadoId !== undefined && { empleadoId: data.empleadoId }),
      ...(data.clientesId !== undefined && { clientesId: data.clientesId }),
      ...(data.fecha !== undefined && { fecha: data.fecha }),
      ...(data.metodoPago !== undefined && { metodoPago: data.metodoPago }),
      ...(data.tipoVenta !== undefined && { tipoVenta: data.tipoVenta }),
      ...(data.total !== undefined && { total: data.total }),
      ...(data.estado !== undefined && { estado: data.estado }),
    },
    include: {
      clientes: true,
      empleados: true,
      venta_producto: {
        include: {
          productos: true,
        },
      },
    },
  });
};

export const eliminarVentaService = async (id: number) => {
  return prisma.$transaction(async (tx) => {
    const items = await tx.venta_producto.findMany({ where: { ventaId: id } });
    for (const item of items) {
      await tx.productos.update({
        where: { id: item.productoId },
        data: { stock: { increment: item.cantidad } },
      });
    }

    await tx.venta_producto.deleteMany({ where: { ventaId: id } });
    await tx.contabilidad.deleteMany({ where: { ventaId: id } });

    return tx.ventas.delete({
      where: { id },
    });
  });
};
