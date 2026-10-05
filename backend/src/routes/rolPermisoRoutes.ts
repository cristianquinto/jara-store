import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getRolPermisos,
  getRolPermiso,
  crearRolPermiso,
  actualizarRolPermiso,
  eliminarRolPermiso,
} from "../controllers/rolPermisoController";

const router = Router();

router.get("/", authMiddleware, getRolPermisos);
router.get("/:id", authMiddleware, getRolPermiso);
router.post("/", authMiddleware, crearRolPermiso);
router.put("/:id", authMiddleware, actualizarRolPermiso);
router.delete("/:id", authMiddleware, eliminarRolPermiso);

export default router;
