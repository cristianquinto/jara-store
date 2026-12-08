import { obtenerVendedoresService } from "../services/empleadosService";
import { Request, Response } from "express";
import {
  obtenerVentasService,
  obtenerVentaPorIdService,
  crearVentaService,
  actualizarVentaService,
  eliminarVentaService,
  VentaError,
} from "../services/ventasService";
import { ventaSchema, actualizarVentaSchema } from "../validations/ventasValidation";

export const getVentas = async (_req: Request, res: Response) => {
  try {
    const ventas = await obtenerVentasService();
    res.status(200).json(ventas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener las ventas" });
  }
};

export const getVenta = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const venta = await obtenerVentaPorIdService(id);
    if (!venta) {
      return res.status(404).json({ mensaje: "Venta no encontrada" });
    }

    res.status(200).json(venta);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener la venta" });
  }
};

export const crearVenta = async (req: Request, res: Response) => {
  const resultado = ventaSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const venta = await crearVentaService(resultado.data);
    res.status(201).json(venta);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "El cliente o empleado especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al crear la venta" });
  }
};

export const actualizarVenta = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarVentaSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const venta = await actualizarVentaService(id, resultado.data);
    res.status(200).json(venta);
  } catch (error: any) {
    console.error(error);
    if (error instanceof VentaError) {
      return res.status(error.status).json({ mensaje: error.message });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Venta no encontrada" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "El cliente o empleado especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al actualizar la venta" });
  }
};

export const eliminarVenta = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const venta = await eliminarVentaService(id);
    res.status(200).json({
      mensaje: "Venta eliminada correctamente",
      venta,
    });
  } catch (error: any) {
    console.error(error);
    if (error instanceof VentaError) {
      return res.status(error.status).json({ mensaje: error.message });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Venta no encontrada" });
    }
    res.status(500).json({ mensaje: "Error al eliminar la venta" });
  }
};

export const getVendedores = async (_req: Request, res: Response) => {
  try {
    res.json(await obtenerVendedoresService());
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los vendedores" });
  }
};
