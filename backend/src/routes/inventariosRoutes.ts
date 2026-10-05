import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getInventarios,
  getInventario,
  crearInventario,
  actualizarInventario,
  eliminarInventario,
} from "../controllers/inventariosController";

const router = Router();

router.get("/", authMiddleware, getInventarios);
router.get("/:id", authMiddleware, getInventario);
router.post("/", authMiddleware, crearInventario);
router.put("/:id", authMiddleware, actualizarInventario);
router.delete("/:id", authMiddleware, eliminarInventario);

export default router;
