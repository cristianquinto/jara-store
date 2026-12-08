import { Request, Response } from "express";
import {
  obtenerClientesService,
  obtenerClientePorIdService,
  obtenerClientePorDocumentoService,
  crearClienteService,
  actualizarClienteService,
  eliminarClienteService,
} from "../services/clientesService";
import { clienteSchema, actualizarClienteSchema } from "../validations/clientesValidation";

export const getClientes = async (req: Request, res: Response) => {
  try {
    const { documento } = req.query;
    if (documento && typeof documento === "string") {
      const cliente = await obtenerClientePorDocumentoService(documento);
      if (!cliente) {
        return res.status(404).json({ mensaje: "Cliente no encontrado con ese documento" });
      }
      return res.status(200).json(cliente);
    }

    const clientes = await obtenerClientesService();
    res.status(200).json(clientes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los clientes" });
  }
};

export const getCliente = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const cliente = await obtenerClientePorIdService(id);
    if (!cliente) {
      return res.status(404).json({ mensaje: "Cliente no encontrado" });
    }

    res.status(200).json(cliente);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el cliente" });
  }
};

export const crearCliente = async (req: Request, res: Response) => {
  const resultado = clienteSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const cliente = await crearClienteService(resultado.data);
    res.status(201).json(cliente);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2002") {
      const target = (error.meta?.target as string[]) || [];
      if (target.includes("numero_documento")) {
        return res.status(409).json({ mensaje: "El número de documento ya está registrado" });
      }
      if (target.includes("email")) {
        return res.status(409).json({ mensaje: "El correo electrónico ya está registrado en clientes" });
      }
      return res.status(409).json({ mensaje: "Ya existe un registro con esos datos únicos" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "No existe un usuario con el correo electrónico proporcionado para asociar el cliente",
      });
    }
    res.status(500).json({ mensaje: "Error al crear el cliente" });
  }
};

export const actualizarCliente = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarClienteSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const cliente = await actualizarClienteService(id, resultado.data);
    res.status(200).json(cliente);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Cliente no encontrado" });
    }
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "El documento o email ya se encuentra en uso" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "El correo electrónico no coincide con un usuario registrado",
      });
    }
    res.status(500).json({ mensaje: "Error al actualizar el cliente" });
  }
};

export const eliminarCliente = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const cliente = await eliminarClienteService(id, req.usuarios?.id);
    res.status(200).json({
      mensaje: "Cliente eliminado correctamente",
      cliente,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Cliente no encontrado" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "No se puede eliminar el cliente porque tiene ventas o cobranzas asociadas",
      });
    }
    res.status(500).json({ mensaje: "Error al eliminar el cliente" });
  }
};
