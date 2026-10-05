import { Request, Response, NextFunction } from "express";

export const roleMiddleware = (rolesPermitidos: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const usuario = req.usuarios;
        if (!usuario || !rolesPermitidos.includes(usuario.rol)) {
            return res.status(403).json({ mensaje: "No tienes permiso" });
        }
        next();
    };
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
