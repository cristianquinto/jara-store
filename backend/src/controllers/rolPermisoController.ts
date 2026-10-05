import { Request, Response } from "express";
import {
  obtenerRolPermisosService,
  obtenerRolPermisoPorIdService,
  obtenerPermisosPorRolIdService,
  crearRolPermisoService,
  actualizarRolPermisoService,
  eliminarRolPermisoService,
} from "../services/rolPermisoService";
import { rolPermisoSchema, actualizarRolPermisoSchema } from "../validations/rolPermisoValidation";

export const getRolPermisos = async (req: Request, res: Response) => {
  try {
    const rolId = req.query.rolId ? Number(req.query.rolId) : undefined;
    if (rolId !== undefined && !isNaN(rolId)) {
      const permisos = await obtenerPermisosPorRolIdService(rolId);
      return res.status(200).json(permisos);
    }

    const rolPermisos = await obtenerRolPermisosService();
    res.status(200).json(rolPermisos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener las asignaciones de rol y permiso" });
  }
};

export const getRolPermiso = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const rolPermiso = await obtenerRolPermisoPorIdService(id);
    if (!rolPermiso) {
      return res.status(404).json({ mensaje: "Asignación rol-permiso no encontrada" });
    }

    res.status(200).json(rolPermiso);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener la asignación rol-permiso" });
  }
};

export const crearRolPermiso = async (req: Request, res: Response) => {
  const resultado = rolPermisoSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const rolPermiso = await crearRolPermisoService(resultado.data);
    res.status(201).json(rolPermiso);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "El rol ya tiene asignado este permiso" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "El rol o permiso especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al asignar permiso al rol" });
  }
};

export const actualizarRolPermiso = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarRolPermisoSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const rolPermiso = await actualizarRolPermisoService(id, resultado.data);
    res.status(200).json(rolPermiso);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Asignación no encontrada" });
    }
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "La combinación de rol y permiso ya existe" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "El rol o permiso especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al actualizar la asignación rol-permiso" });
  }
};

export const eliminarRolPermiso = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const rolPermiso = await eliminarRolPermisoService(id);
    res.status(200).json({
      mensaje: "Asignación eliminada correctamente",
      rolPermiso,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Asignación no encontrada" });
    }
    res.status(500).json({ mensaje: "Error al eliminar la asignación rol-permiso" });
  }
};
