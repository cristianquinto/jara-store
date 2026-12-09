import { Request, Response } from "express";
import {
  obtenerInventariosService,
  obtenerInventarioPorIdService,
  obtenerInventariosPorProductoIdService,
  crearInventarioService,
  actualizarInventarioService,
  eliminarInventarioService,
  InventarioError,
} from "../services/inventariosService";
import { inventarioSchema, actualizarInventarioSchema } from "../validations/inventariosValidation";

export const getInventarios = async (req: Request, res: Response) => {
  try {
    const productoId = req.query.productoId ? Number(req.query.productoId) : undefined;
    if (productoId !== undefined && !isNaN(productoId)) {
      const inventarios = await obtenerInventariosPorProductoIdService(productoId);
      return res.status(200).json(inventarios);
    }

    const inventarios = await obtenerInventariosService();
    res.status(200).json(inventarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los registros de inventario" });
  }
};

export const getInventario = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const inventario = await obtenerInventarioPorIdService(id);
    if (!inventario) {
      return res.status(404).json({ mensaje: "Registro de inventario no encontrado" });
    }

    res.status(200).json(inventario);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el registro de inventario" });
  }
};

export const crearInventario = async (req: Request, res: Response) => {
  const resultado = inventarioSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const inventario = await crearInventarioService(resultado.data);
    res.status(201).json(inventario);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "El producto especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al registrar el movimiento de inventario" });
  }
};

export const actualizarInventario = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarInventarioSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const inventario = await actualizarInventarioService(id, resultado.data);
    res.status(200).json(inventario);
  } catch (error: any) {
    if (error instanceof InventarioError) {
      return res.status(error.status).json({ mensaje: error.message });
    }
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Registro de inventario no encontrado" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "El producto especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al actualizar el registro de inventario" });
  }
};

export const eliminarInventario = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const inventario = await eliminarInventarioService(id);
    res.status(200).json({
      mensaje: "Registro de inventario eliminado correctamente",
      inventario,
    });
  } catch (error: any) {
    if (error instanceof InventarioError) {
      return res.status(error.status).json({ mensaje: error.message });
    }
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Registro de inventario no encontrado" });
    }
    res.status(500).json({ mensaje: "Error al eliminar el registro de inventario" });
  }
};
