import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma";

export const verificarStockDisponible = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { productos } = req.body;
    if (!productos || !Array.isArray(productos) || productos.length === 0) {
      return next();
    }

    for (const item of productos) {
      if (!item.productoId) continue;
      const producto = await prisma.productos.findUnique({
        where: { id: Number(item.productoId) },
      });

      if (!producto) {
        res.status(404).json({
          mensaje: `El producto con ID ${item.productoId} no existe`,
        });
        return;
      }

      if (producto.estado !== "activo") {
        res.status(400).json({
          mensaje: `El producto '${producto.nombreProducto}' no está activo para venta`,
        });
        return;
      }

      const cantidadRequerida = item.cantidad ?? 1;
      if (producto.stock < cantidadRequerida) {
        res.status(400).json({
          mensaje: `Stock insuficiente para el producto '${producto.nombreProducto}'. Disponible: ${producto.stock}, solicitado: ${cantidadRequerida}`,
        });
        return;
      }
    }

    next();
  } catch (error) {
    console.error("Error en middleware verificarStockDisponible:", error);
    res.status(500).json({ mensaje: "Error al validar la disponibilidad de inventario" });
  }
};

export const verificarClienteyEmpleadoActivos = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { clientesId, empleadoId } = req.body;

    if (clientesId) {
      const cliente = await prisma.clientes.findUnique({
        where: { id: Number(clientesId) },
      });
      if (!cliente) {
        res.status(404).json({ mensaje: "El cliente especificado no existe" });
        return;
      }
      if (cliente.estado !== "activo") {
        res.status(400).json({ mensaje: "El cliente se encuentra inactivo" });
        return;
      }
    }

    if (empleadoId) {
      const empleado = await prisma.empleados.findUnique({
        where: { id: Number(empleadoId) },
      });
      if (!empleado) {
        res.status(404).json({ mensaje: "El empleado especificado no existe" });
        return;
      }
      if (empleado.estado !== "activo") {
        res.status(400).json({ mensaje: "El empleado se encuentra inactivo" });
        return;
      }
    }

    next();
  } catch (error) {
    console.error("Error en middleware verificarClienteyEmpleadoActivos:", error);
    res.status(500).json({ mensaje: "Error al validar estado de cliente y empleado" });
  }
};
