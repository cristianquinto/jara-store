import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";

export const validateBody = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        mensaje: "Datos inválidos en el cuerpo de la petición",
        errores: result.error.issues,
      });
      return;
    }
    req.body = result.data;
    next();
  };
};

export const validateParams = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      res.status(400).json({
        mensaje: "Parámetros de ruta inválidos",
        errores: result.error.issues,
      });
      return;
    }
    req.params = result.data as any;
    next();
  };
};
