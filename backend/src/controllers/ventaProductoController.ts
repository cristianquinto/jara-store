import { Request, Response } from "express";
import {
  obtenerVentaProductosService,
  obtenerVentaProductoPorIdService,
  obtenerProductosPorVentaIdService,
  crearVentaProductoService,
  actualizarVentaProductoService,
  eliminarVentaProductoService,
} from "../services/ventaProductoService";
import { ventaProductoSchema, actualizarVentaProductoSchema } from "../validations/ventaProductoValidation";

export const getVentaProductos = async (req: Request, res: Response) => {
  try {
    const ventaId = req.query.ventaId ? Number(req.query.ventaId) : undefined;
    if (ventaId !== undefined && !isNaN(ventaId)) {
      const productos = await obtenerProductosPorVentaIdService(ventaId);
      return res.status(200).json(productos);
    }

    const lista = await obtenerVentaProductosService();
    res.status(200).json(lista);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los detalles de productos en ventas" });
  }
};

export const getVentaProducto = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const registro = await obtenerVentaProductoPorIdService(id);
    if (!registro) {
      return res.status(404).json({ mensaje: "Detalle de venta no encontrado" });
    }

    res.status(200).json(registro);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el detalle de venta" });
  }
};

export const crearVentaProducto = async (req: Request, res: Response) => {
  const resultado = ventaProductoSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const nuevo = await crearVentaProductoService(resultado.data);
    res.status(201).json(nuevo);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "El producto ya está agregado a esta venta" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "La venta o el producto especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al agregar producto a la venta" });
  }
};

export const actualizarVentaProducto = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarVentaProductoSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const actualizado = await actualizarVentaProductoService(id, resultado.data);
    res.status(200).json(actualizado);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Detalle de venta no encontrado" });
    }
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "La combinación de venta y producto ya existe" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "La venta o el producto especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al actualizar el detalle de venta" });
  }
};

export const eliminarVentaProducto = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const eliminado = await eliminarVentaProductoService(id);
    res.status(200).json({
      mensaje: "Detalle de venta eliminado correctamente",
      eliminado,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Detalle de venta no encontrado" });
    }
    res.status(500).json({ mensaje: "Error al eliminar el detalle de venta" });
  }
};
