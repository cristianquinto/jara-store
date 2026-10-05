import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getContabilidad,
  getContabilidadPorId,
  crearContabilidad,
  actualizarContabilidad,
  eliminarContabilidad,
} from "../controllers/contabilidadController";

const router = Router();

router.get("/", authMiddleware, getContabilidad);
router.get("/:id", authMiddleware, getContabilidadPorId);
router.post("/", authMiddleware, crearContabilidad);
router.put("/:id", authMiddleware, actualizarContabilidad);
router.delete("/:id", authMiddleware, eliminarContabilidad);

export default router;
