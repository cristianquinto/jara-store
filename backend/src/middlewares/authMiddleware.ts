import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authorization = req.headers.authorization;
        if (!authorization) return res.status(401).json({ mensaje: "No se proporcionó el token" });
        const token = authorization.split(" ")[1];
        if (!token) {
            return res.status(401).json({ mensaje: "Token no proporcionado" });
        }
        const secret = process.env.JWT_SECRET || "una_clave_larga_y_secreta_que_solo_tu_conozcas";
        const decoded = jwt.verify(token, secret);
        req.usuarios = decoded as any;
        next();
    } catch {
        return res.status(401).json({ mensaje: "Token inválido o expirado" });
    }
};