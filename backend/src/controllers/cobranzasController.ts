import { Request, Response } from "express";
import {
  obtenerCobranzasService,
  obtenerCobranzaPorIdService,
  obtenerCobranzasPorClienteIdService,
  crearCobranzaService,
  actualizarCobranzaService,
  eliminarCobranzaService,
} from "../services/cobranzasService";
import { cobranzaSchema, actualizarCobranzaSchema } from "../validations/cobranzasValidation";

export const getCobranzas = async (req: Request, res: Response) => {
  try {
    const clienteId = req.query.clienteId ? Number(req.query.clienteId) : undefined;
    if (clienteId !== undefined && !isNaN(clienteId)) {
      const cobranzas = await obtenerCobranzasPorClienteIdService(clienteId);
      return res.status(200).json(cobranzas);
    }

    const cobranzas = await obtenerCobranzasService();
    res.status(200).json(cobranzas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener las cobranzas" });
  }
};

export const getCobranza = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const cobranza = await obtenerCobranzaPorIdService(id);
    if (!cobranza) {
      return res.status(404).json({ mensaje: "Cobranza no encontrada" });
    }

    res.status(200).json(cobranza);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener la cobranza" });
  }
};

export const crearCobranza = async (req: Request, res: Response) => {
  const resultado = cobranzaSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const cobranza = await crearCobranzaService(resultado.data);
    res.status(201).json(cobranza);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "El cliente especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al registrar la cobranza" });
  }
};

export const actualizarCobranza = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarCobranzaSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const cobranza = await actualizarCobranzaService(id, resultado.data);
    res.status(200).json(cobranza);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Cobranza no encontrada" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "El cliente especificado no existe" });
    }
    res.status(500).json({ mensaje: "Error al actualizar la cobranza" });
  }
};

export const eliminarCobranza = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const cobranza = await eliminarCobranzaService(id);
    res.status(200).json({
      mensaje: "Cobranza eliminada correctamente",
      cobranza,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Cobranza no encontrada" });
    }
    res.status(500).json({ mensaje: "Error al eliminar la cobranza" });
  }
};
