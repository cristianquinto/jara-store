import { limitePedidosTienda } from "../middlewares/rateLimitMiddleware";
import { Router } from "express";
import { getProductosTienda } from "../controllers/productosController";
import { crearPedidoTienda } from "../controllers/tiendaController";

// Rutas públicas de la tienda (sin autenticación)
const router = Router();

router.get("/productos", getProductosTienda);
router.post("/pedidos", limitePedidosTienda, crearPedidoTienda);

export default router;
