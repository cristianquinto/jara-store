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

// Nombres de los roles tal como están en la tabla `roles`.
export const ROLES = { ADMIN: "Admin", EMPLEADO: "Empleado", CLIENTE: "Cliente" } as const;

export const soloAdmin = roleMiddleware([ROLES.ADMIN]);

// Personal de la tienda: Admin y Empleado.
export const soloPersonal = roleMiddleware([ROLES.ADMIN, ROLES.EMPLEADO]);

// Módulos operativos (catálogo, inventario, ventas, clientes, cobranza): el personal consulta,
// crea y edita; eliminar es solo del Admin. Un Cliente no entra (tiene su propia ruta /mi-cuenta).
export const personalEliminaAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.method === "DELETE") return soloAdmin(req, res, next);
  return soloPersonal(req, res, next);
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
