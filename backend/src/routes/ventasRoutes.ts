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
  getVendedores,
} from "../controllers/ventasController";

const router = Router();

router.get("/", authMiddleware, getVentas);
// Antes de "/:id". Empleados activos sin datos sensibles, para elegir el vendedor de una venta.
router.get("/vendedores", authMiddleware, getVendedores);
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
