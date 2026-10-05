import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  obtenerUsuariosService,
  obtenerUsuarioPorIdService,
  crearUsuarioService,
  actualizarUsuarioService,
  eliminarUsuarioService,
  buscarUsuarioPorEmailService,
} from "../services/usuariosService";
import { usuarioSchema, actualizarUsuarioSchema } from "../validations/usuariosValidation";


// Controlador para obtener todos los usuarios (GET /usuarios)
export const getUsuarios = async (_req: Request, res: Response) => {
  try {
    const usuarios = await obtenerUsuariosService();
    res.status(200).json(usuarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los usuarios" });
  }
};

// Controlador para obtener un usuario por ID (GET /usuarios/:id)
export const getUsuario = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }
    const usuario = await obtenerUsuarioPorIdService(id);
    if (!usuario) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }
    res.status(200).json(usuario);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el usuario" });
  }
};

// Controlador para crear un nuevo usuario (POST /usuarios)
export const crearUsuario = async (req: Request, res: Response) => {
  const resultado = usuarioSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const usuario = await crearUsuarioService(resultado.data);
    res.status(201).json(usuario);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "El email ya está registrado" });
    }
    res.status(500).json({ mensaje: "Error al crear usuario" });
  }
};

// Controlador para actualizar un usuario existente (PUT /usuarios/:id)
export const actualizarUsuario = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarUsuarioSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const usuario = await actualizarUsuarioService(id, resultado.data);
    res.status(200).json(usuario);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "El email ya está en uso" });
    }
    res.status(500).json({ mensaje: "Error al actualizar el usuario" });
  }
};

// Controlador para eliminar un usuario (DELETE /usuarios/:id)
export const eliminarUsuario = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }
    const usuario = await eliminarUsuarioService(id);
    res.status(200).json({
      mensaje: "Usuario eliminado correctamente",
      usuario,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }
    res.status(500).json({ mensaje: "Error al eliminar el usuario" });
  }
};

// Controlador para login (POST /usuarios/login o POST /login)
export const loginUsuario = async (req: Request, res: Response) => {
  try {
    const { email, correo, contrase_a, password } = req.body;
    const userEmail = email || correo;
    const userPass = contrase_a || password;

    if (!userEmail || !userPass) {
      return res.status(400).json({ mensaje: "Email y contraseña son requeridos" });
    }

    const usuario = await buscarUsuarioPorEmailService(userEmail);
    if (!usuario) {
      return res.status(401).json({ mensaje: "Credenciales inválidas" });
    }

    let isMatch = false;
    try {
      isMatch = await bcrypt.compare(userPass, usuario.contrase_a);
    } catch {
      isMatch = false;
    }

    if (!isMatch && userPass !== usuario.contrase_a) {
      return res.status(401).json({ mensaje: "Credenciales inválidas" });
    }

    const secret = process.env.JWT_SECRET || "una_clave_larga_y_secreta_que_solo_tu_conozcas";
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rolId: usuario.rolId,
        rol: usuario.roles?.nombre || "Admin",
      },
      secret,
      { expiresIn: "7d" }
    );

    const rolNombre = usuario.roles?.nombre || "Admin";
    res.status(200).json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rolId: usuario.rolId,
        estado: usuario.estado,
        rol: rolNombre,
        roles: usuario.roles || {
          id: usuario.rolId,
          nombre: rolNombre,
          estado: "activo",
        },
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ mensaje: "Error interno al iniciar sesión" });
  }
};
