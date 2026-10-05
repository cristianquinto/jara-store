import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getCobranzas,
  getCobranza,
  crearCobranza,
  actualizarCobranza,
  eliminarCobranza,
} from "../controllers/cobranzasController";

const router = Router();

router.get("/", authMiddleware, getCobranzas);
router.get("/:id", authMiddleware, getCobranza);
router.post("/", authMiddleware, crearCobranza);
router.put("/:id", authMiddleware, actualizarCobranza);
router.delete("/:id", authMiddleware, eliminarCobranza);

export default router;
