import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getRoles,
  getRol,
  crearRol,
  actualizarRol,
  eliminarRol,
} from "../controllers/rolesController";

const router = Router();

router.get("/", authMiddleware, getRoles);
router.get("/:id", authMiddleware, getRol);
router.post("/", authMiddleware, crearRol);
router.put("/:id", authMiddleware, actualizarRol);
router.delete("/:id", authMiddleware, eliminarRol);

export default router;
