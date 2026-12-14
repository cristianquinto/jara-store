import { Request, Response } from "express";
import {
  obtenerRolesService,
  obtenerRolPorIdService,
  crearRolService,
  actualizarRolService,
  eliminarRolService,
  revisarNombreRolService,
} from "../services/rolesService";
import { rolSchema, actualizarRolSchema } from "../validations/rolesValidation";

export const getRoles = async (_req: Request, res: Response) => {
  try {
    const roles = await obtenerRolesService();
    res.status(200).json(roles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los roles" });
  }
};

export const getRol = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const rol = await obtenerRolPorIdService(id);
    if (!rol) {
      return res.status(404).json({ mensaje: "Rol no encontrado" });
    }

    res.status(200).json(rol);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el rol" });
  }
};

export const crearRol = async (req: Request, res: Response) => {
  const resultado = rolSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const nombreInvalido = await revisarNombreRolService(resultado.data.nombre);
    if (nombreInvalido) return res.status(409).json({ mensaje: nombreInvalido });

    const rol = await crearRolService(resultado.data);
    res.status(201).json(rol);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al crear el rol" });
  }
};

export const actualizarRol = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarRolSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    if (resultado.data.nombre !== undefined) {
      const nombreInvalido = await revisarNombreRolService(resultado.data.nombre, id);
      if (nombreInvalido) return res.status(409).json({ mensaje: nombreInvalido });
    }

    const rol = await actualizarRolService(id, resultado.data);
    res.status(200).json(rol);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Rol no encontrado" });
    }
    res.status(500).json({ mensaje: "Error al actualizar el rol" });
  }
};

export const eliminarRol = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const rol = await eliminarRolService(id);
    res.status(200).json({
      mensaje: "Rol eliminado correctamente",
      rol,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Rol no encontrado" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "No se puede eliminar el rol porque tiene usuarios o permisos asociados",
      });
    }
    res.status(500).json({ mensaje: "Error al eliminar el rol" });
  }
};
