import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getVentaProductos,
  getVentaProducto,
  crearVentaProducto,
  actualizarVentaProducto,
  eliminarVentaProducto,
} from "../controllers/ventaProductoController";

const router = Router();

router.get("/", authMiddleware, getVentaProductos);
router.get("/:id", authMiddleware, getVentaProducto);
router.post("/", authMiddleware, crearVentaProducto);
router.put("/:id", authMiddleware, actualizarVentaProducto);
router.delete("/:id", authMiddleware, eliminarVentaProducto);

export default router;
