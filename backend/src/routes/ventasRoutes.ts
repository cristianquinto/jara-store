import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  verificarStockDisponible,
  verificarClienteyEmpleadoActivos,
} from "../middlewares/ventasMiddleware";
import {
  getVentas,
  getVenta,
  crearVenta,
  actualizarVenta,
  eliminarVenta,
} from "../controllers/ventasController";

const router = Router();

router.get("/", authMiddleware, getVentas);
router.get("/:id", authMiddleware, getVenta);
router.post(
  "/",
  authMiddleware,
  verificarClienteyEmpleadoActivos,
  verificarStockDisponible,
  crearVenta
);
router.put("/:id", authMiddleware, actualizarVenta);
router.delete("/:id", authMiddleware, eliminarVenta);

export default router;
