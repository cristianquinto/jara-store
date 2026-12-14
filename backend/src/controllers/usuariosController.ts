import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  obtenerUsuariosService,
  obtenerUsuarioPorIdService,
  crearUsuarioService,
  actualizarUsuarioService,
  eliminarUsuarioService,
  buscarUsuarioParaLoginService,
  revisarRolAsignableService,
} from "../services/usuariosService";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/jwt";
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
    const rolInvalido = await revisarRolAsignableService(resultado.data.rolId);
    if (rolInvalido) return res.status(400).json({ mensaje: rolInvalido });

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

    if (id === req.usuarios?.id) {
      const { estado, rolId } = resultado.data;
      if ((estado && estado !== "activo") || (rolId !== undefined && rolId !== req.usuarios.rolId)) {
        return res.status(400).json({ mensaje: "No puedes desactivar tu propia cuenta ni cambiarte el rol" });
      }
    }

    // El rol solo se revisa si cambia: así se pueden editar otros datos de un usuario
    // aunque su rol actual haya quedado inactivo.
    const { rolId } = resultado.data;
    if (rolId !== undefined) {
      const actual = await obtenerUsuarioPorIdService(id);
      if (!actual) return res.status(404).json({ mensaje: "Usuario no encontrado" });
      if (actual.rolId !== rolId) {
        const rolInvalido = await revisarRolAsignableService(rolId);
        if (rolInvalido) return res.status(400).json({ mensaje: rolInvalido });
      }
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
    if (id === req.usuarios?.id) {
      return res.status(400).json({ mensaje: "No puedes eliminar tu propia cuenta" });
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

// Hash de relleno: si el correo no existe igual se ejecuta bcrypt, para que el
// tiempo de respuesta no revele qué correos están registrados.
const HASH_DE_RELLENO = bcrypt.hashSync("contraseña-que-no-existe", 10);

// Controlador para login (POST /login o POST /usuarios/login)
export const loginUsuario = async (req: Request, res: Response) => {
  try {
    const { email, correo, contrase_a, password } = req.body ?? {};
    const userEmail = typeof (email ?? correo) === "string" ? String(email ?? correo).trim().toLowerCase() : "";
    const userPass = typeof (contrase_a ?? password) === "string" ? String(contrase_a ?? password) : "";

    if (!userEmail || !userPass) {
      return res.status(400).json({ mensaje: "Email y contraseña son requeridos" });
    }

    const usuario = await buscarUsuarioParaLoginService(userEmail);
    const coincide = await bcrypt.compare(userPass, usuario?.contrase_a ?? HASH_DE_RELLENO);

    if (!usuario || !coincide) {
      return res.status(401).json({ mensaje: "Credenciales inválidas" });
    }

    if (usuario.estado?.toLowerCase() !== "activo") {
      return res.status(403).json({ mensaje: "Tu cuenta está inactiva. Contacta al administrador." });
    }

    const rolNombre = usuario.roles?.nombre ?? "Sin rol";
    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, nombre: usuario.nombre, rolId: usuario.rolId, rol: rolNombre },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(200).json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rolId: usuario.rolId,
        estado: usuario.estado,
        rol: rolNombre,
        roles: usuario.roles,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ mensaje: "Error interno al iniciar sesión" });
  }
};
