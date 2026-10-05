import { Request } from 'express';

declare global {
    namespace Express {
        interface Request {
            usuarios?: any; // Reemplaza 'any' por la interfaz/tipo real de tu usuario si la tienes
            }
        }
    }