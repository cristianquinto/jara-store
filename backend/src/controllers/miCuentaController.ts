import { Request, Response } from "express";
import {
  CuentaError,
  actualizarPerfilService,
  cambiarContrasenaService,
  listarVentasPropiasService,
  obtenerPerfilService,
  obtenerVentaPropiaService,
} from "../services/miCuentaService";
import { cambioContrasenaSchema, perfilSchema } from "../validations/miCuentaValidation";

// Responde los errores de negocio con su código; el resto como error interno.
function responderError(res: Response, error: unknown, mensaje: string) {
  if (error instanceof CuentaError) return res.status(error.status).json({ mensaje: error.message });
  console.error(mensaje, error);
  return res.status(500).json({ mensaje });
}

export const getPerfil = async (req: Request, res: Response) => {
  try {
    res.json(await obtenerPerfilService(req.usuarios!));
  } catch (error) {
    responderError(res, error, "Error al obtener tu perfil");
  }
};

export const actualizarPerfil = async (req: Request, res: Response) => {
  const r = perfilSchema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ mensaje: "Revisa los datos del formulario", errores: r.error.issues });
  try {
    res.json(await actualizarPerfilService(req.usuarios!, r.data));
  } catch (error) {
    responderError(res, error, "Error al actualizar tu perfil");
  }
};

export const cambiarContrasena = async (req: Request, res: Response) => {
  const r = cambioContrasenaSchema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ mensaje: r.error.issues[0]?.message ?? "Datos inválidos", errores: r.error.issues });
  try {
    await cambiarContrasenaService(req.usuarios!.id, r.data.actual, r.data.nueva);
    res.json({ mensaje: "Tu contraseña se cambió correctamente" });
  } catch (error) {
    responderError(res, error, "Error al cambiar la contraseña");
  }
};

export const getPedidos = async (req: Request, res: Response) => {
  try {
    res.json(await listarVentasPropiasService(req.usuarios!, "pedidos"));
  } catch (error) {
    responderError(res, error, "Error al obtener tus pedidos");
  }
};

export const getCompras = async (req: Request, res: Response) => {
  try {
    res.json(await listarVentasPropiasService(req.usuarios!, "compras"));
  } catch (error) {
    responderError(res, error, "Error al obtener tus compras");
  }
};

export const getCompra = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(404).json({ mensaje: "Compra no encontrada" });
  try {
    res.json(await obtenerVentaPropiaService(req.usuarios!, id));
  } catch (error) {
    responderError(res, error, "Error al obtener la compra");
  }
};
