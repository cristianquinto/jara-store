import { Request, Response } from "express";
import {
  obtenerCategoriasService,
  obtenerCategoriaPorIdService,
  crearCategoriaService,
  actualizarCategoriaService,
  eliminarCategoriaService,
} from "../services/categoriasService";
import { categoriaSchema, actualizarCategoriaSchema } from "../validations/categoriasValidation";

export const getCategorias = async (_req: Request, res: Response) => {
  try {
    const categorias = await obtenerCategoriasService();
    res.status(200).json(categorias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener las categorías" });
  }
};

export const getCategoria = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const categoria = await obtenerCategoriaPorIdService(id);
    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    res.status(200).json(categoria);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener la categoría" });
  }
};

export const crearCategoria = async (req: Request, res: Response) => {
  const resultado = categoriaSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const categoria = await crearCategoriaService(resultado.data);
    res.status(201).json(categoria);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al crear la categoría" });
  }
};

export const actualizarCategoria = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarCategoriaSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const categoria = await actualizarCategoriaService(id, resultado.data);
    res.status(200).json(categoria);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }
    res.status(500).json({ mensaje: "Error al actualizar la categoría" });
  }
};

export const eliminarCategoria = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const categoria = await eliminarCategoriaService(id);
    res.status(200).json({
      mensaje: "Categoría eliminada correctamente",
      categoria,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "No se puede eliminar la categoría porque tiene productos asociados",
      });
    }
    res.status(500).json({ mensaje: "Error al eliminar la categoría" });
  }
};
