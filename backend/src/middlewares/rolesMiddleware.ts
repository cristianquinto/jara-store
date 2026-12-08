import { Request, Response, NextFunction } from "express";

const tieneRol = (req: Request, rolesPermitidos: string[]) => {
  const rol = req.usuarios?.rol?.toLowerCase();
  return !!rol && rolesPermitidos.some((r) => r.toLowerCase() === rol);
};

// Va siempre después de authMiddleware.
export const roleMiddleware = (rolesPermitidos: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!tieneRol(req, rolesPermitidos)) {
      return res.status(403).json({ mensaje: "No tienes permiso para realizar esta acción" });
    }
    next();
  };
};

export const soloAdmin = roleMiddleware(["Admin"]);

// Cualquier usuario con sesión puede consultar (GET); crear, editar o borrar es solo para Admin.
export const lecturaLibreEscrituraAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.method === "GET" || req.method === "HEAD") return next();
  return soloAdmin(req, res, next);
};

export const verificarHorario = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const horaActual = new Date().getHours();
    if (horaActual < 8 || horaActual > 20) {
        res.status(403).json({
            mensaje: "La tienda está cerrada, vuelve en horario de atención",
        });
        return; // se detiene aquí, nunca llama a next()
        }
    next(); // todo bien, continúa hacia el controller
};
