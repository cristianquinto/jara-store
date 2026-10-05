import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getPermisos,
  getPermiso,
  crearPermiso,
  actualizarPermiso,
  eliminarPermiso,
} from "../controllers/permisosController";

const router = Router();

router.get("/", authMiddleware, getPermisos);
router.get("/:id", authMiddleware, getPermiso);
router.post("/", authMiddleware, crearPermiso);
router.put("/:id", authMiddleware, actualizarPermiso);
router.delete("/:id", authMiddleware, eliminarPermiso);

export default router;
