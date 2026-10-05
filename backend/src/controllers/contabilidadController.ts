import { Request, Response } from "express";
import {
  obtenerContabilidadService,
  obtenerContabilidadPorIdService,
  obtenerContabilidadPorVentaIdService,
  crearContabilidadService,
  actualizarContabilidadService,
  eliminarContabilidadService,
} from "../services/contabilidadService";
import { contabilidadSchema, actualizarContabilidadSchema } from "../validations/contabilidadValidation";

export const getContabilidad = async (req: Request, res: Response) => {
  try {
    const ventaId = req.query.ventaId ? Number(req.query.ventaId) : undefined;
    if (ventaId !== undefined && !isNaN(ventaId)) {
      const registros = await obtenerContabilidadPorVentaIdService(ventaId);
      return res.status(200).json(registros);
    }

    const registros = await obtenerContabilidadService();
    res.status(200).json(registros);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los registros contables" });
  }
};

export const getContabilidadPorId = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const registro = await obtenerContabilidadPorIdService(id);
    if (!registro) {
      return res.status(404).json({ mensaje: "Registro contable no encontrado" });
    }

    res.status(200).json(registro);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el registro contable" });
  }
};

export const crearContabilidad = async (req: Request, res: Response) => {
  const resultado = contabilidadSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const registro = await crearContabilidadService(resultado.data);
    res.status(201).json(registro);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "La venta o el empleado especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al registrar el movimiento contable" });
  }
};

export const actualizarContabilidad = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarContabilidadSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const registro = await actualizarContabilidadService(id, resultado.data);
    res.status(200).json(registro);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Registro contable no encontrado" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "La venta o el empleado especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al actualizar el registro contable" });
  }
};

export const eliminarContabilidad = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const registro = await eliminarContabilidadService(id);
    res.status(200).json({
      mensaje: "Registro contable eliminado correctamente",
      registro,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Registro contable no encontrado" });
    }
    res.status(500).json({ mensaje: "Error al eliminar el registro contable" });
  }
};
