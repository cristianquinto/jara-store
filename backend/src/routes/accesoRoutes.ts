import { Router } from "express";
import { restablecer, solicitarEnlace } from "../controllers/accesoController";
import { limiteRestablecer, limiteSolicitarAcceso } from "../middlewares/rateLimitMiddleware";

// Públicas: crear o recuperar la contraseña por correo (los compradores de la tienda no tienen una).
const router = Router();

router.post("/solicitar", limiteSolicitarAcceso, solicitarEnlace);
router.post("/restablecer", limiteRestablecer, restablecer);

export default router;
