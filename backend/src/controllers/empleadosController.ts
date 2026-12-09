import { Request, Response } from "express";
import {
  obtenerEmpleadosService,
  obtenerEmpleadoPorIdService,
  obtenerEmpleadoPorDocumentoService,
  crearEmpleadoService,
  actualizarEmpleadoService,
  eliminarEmpleadoService,
} from "../services/empleadosService";
import { empleadoSchema, actualizarEmpleadoSchema } from "../validations/empleadosValidation";

export const getEmpleados = async (req: Request, res: Response) => {
  try {
    const { documento } = req.query;
    if (documento && typeof documento === "string") {
      const empleado = await obtenerEmpleadoPorDocumentoService(documento);
      if (!empleado) {
        return res.status(404).json({ mensaje: "Empleado no encontrado con ese documento" });
      }
      return res.status(200).json(empleado);
    }

    const empleados = await obtenerEmpleadosService();
    res.status(200).json(empleados);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los empleados" });
  }
};

export const getEmpleado = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const empleado = await obtenerEmpleadoPorIdService(id);
    if (!empleado) {
      return res.status(404).json({ mensaje: "Empleado no encontrado" });
    }

    res.status(200).json(empleado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el empleado" });
  }
};

export const crearEmpleado = async (req: Request, res: Response) => {
  const resultado = empleadoSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const empleado = await crearEmpleadoService(resultado.data);
    res.status(201).json(empleado);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2002") {
      const target = (error.meta?.target as string[]) || [];
      if (target.includes("numero_documento")) {
        return res.status(409).json({ mensaje: "El número de documento ya está registrado" });
      }
      if (target.includes("email")) {
        return res.status(409).json({ mensaje: "El correo electrónico ya está registrado en empleados" });
      }
      return res.status(409).json({ mensaje: "Ya existe un registro con esos datos únicos" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "No existe un usuario con el correo electrónico proporcionado para asociar el empleado",
      });
    }
    res.status(500).json({ mensaje: "Error al crear el empleado" });
  }
};

export const actualizarEmpleado = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarEmpleadoSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const empleado = await actualizarEmpleadoService(id, resultado.data);
    res.status(200).json(empleado);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Empleado no encontrado" });
    }
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "El documento o email ya se encuentra en uso" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "El correo electrónico no coincide con un usuario registrado",
      });
    }
    res.status(500).json({ mensaje: "Error al actualizar el empleado" });
  }
};

export const eliminarEmpleado = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const empleado = await eliminarEmpleadoService(id, req.usuarios?.id);
    res.status(200).json({
      mensaje: "Empleado eliminado correctamente",
      empleado,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Empleado no encontrado" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "No se puede eliminar el empleado porque tiene ventas o registros contables asociados",
      });
    }
    res.status(500).json({ mensaje: "Error al eliminar el empleado" });
  }
};
