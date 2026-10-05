import { Request, Response } from "express";
import {
  obtenerPermisosService,
  obtenerPermisoPorIdService,
  crearPermisoService,
  actualizarPermisoService,
  eliminarPermisoService,
} from "../services/permisosService";
import { permisoSchema, actualizarPermisoSchema } from "../validations/permisosValidation";

export const getPermisos = async (_req: Request, res: Response) => {
  try {
    const permisos = await obtenerPermisosService();
    res.status(200).json(permisos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los permisos" });
  }
};

export const getPermiso = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const permiso = await obtenerPermisoPorIdService(id);
    if (!permiso) {
      return res.status(404).json({ mensaje: "Permiso no encontrado" });
    }

    res.status(200).json(permiso);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el permiso" });
  }
};

export const crearPermiso = async (req: Request, res: Response) => {
  const resultado = permisoSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const permiso = await crearPermisoService(resultado.data);
    res.status(201).json(permiso);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al crear el permiso" });
  }
};

export const actualizarPermiso = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarPermisoSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const permiso = await actualizarPermisoService(id, resultado.data);
    res.status(200).json(permiso);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Permiso no encontrado" });
    }
    res.status(500).json({ mensaje: "Error al actualizar el permiso" });
  }
};

export const eliminarPermiso = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const permiso = await eliminarPermisoService(id);
    res.status(200).json({
      mensaje: "Permiso eliminado correctamente",
      permiso,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Permiso no encontrado" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "No se puede eliminar el permiso porque está asociado a uno o más roles",
      });
    }
    res.status(500).json({ mensaje: "Error al eliminar el permiso" });
  }
};
