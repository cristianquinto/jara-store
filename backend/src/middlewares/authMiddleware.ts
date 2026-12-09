import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/jwt";
import { prisma } from "../config/prisma";

export interface UsuarioAutenticado {
  id: number;
  email: string;
  nombre: string;
  rolId: number;
  rol: string;
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  // Puede montarse a nivel de app y de router: si ya se validó, no repetir la consulta.
  if (req.usuarios) return next();

  const [tipo, token] = (req.headers.authorization ?? "").split(" ");
  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ mensaje: "No se proporcionó el token" });
  }

  let id: number;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;
    id = Number(decoded.id);
    if (!Number.isInteger(id)) throw new Error("token sin id");
  } catch {
    return res.status(401).json({ mensaje: "Token inválido o expirado" });
  }

  try {
    // El rol y el estado se leen de la base en cada petición: un usuario desactivado
    // o al que se le cambió el rol pierde el acceso sin esperar a que venza el token.
    const usuario = await prisma.usuarios.findUnique({
      where: { id },
      select: { id: true, email: true, nombre: true, rolId: true, estado: true, roles: { select: { nombre: true } } },
    });

    if (!usuario || usuario.estado?.toLowerCase() !== "activo") {
      return res.status(401).json({ mensaje: "Tu sesión ya no es válida. Inicia sesión de nuevo." });
    }

    req.usuarios = {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rolId: usuario.rolId,
      rol: usuario.roles?.nombre ?? "",
    } satisfies UsuarioAutenticado;
    next();
  } catch (error) {
    console.error("Error validando la sesión:", error);
    res.status(500).json({ mensaje: "Error al validar la sesión" });
  }
};
