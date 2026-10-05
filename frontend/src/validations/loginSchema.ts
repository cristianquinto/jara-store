import { Request, Response, NextFunction } from 'express';
import { z, ZodTypeAny } from 'zod';


const contrase_a = z
.string()
.min(8, 'Mínimo 8 caracteres')
.max(72, 'Máximo 72 caracteres') // límite real de bcrypt
.regex(/[a-z]/, 'Debe tener una minúscula')
.regex(/[A-Z]/, 'Debe tener una mayúscula')
.regex(/\d/, 'Debe tener un número');

const contrase_aRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;

export const registerSchema = z.object({
    email: z.string().trim().toLowerCase().email('Email inválido').max(255),
    contrase_a: contrase_a.regex(contrase_aRegex, 'La contraseña debe tener al menos una letra mayúscula, una letra minúscula, un número y un carácter especial'),
});


export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email("Correo inválido"),
    contrase_a: z.string().min(1, 'Contraseña requerida').max(72),
});

export const validate =
(schema: z.ZodTypeAny) => (req: any, res: any, next: any) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
        message: 'Datos inválidos',
        errors: result.error.flatten().fieldErrors,
    });
    }
    req.body = result.data;
    next();
};


export type LoginForm = z.infer<typeof loginSchema>;