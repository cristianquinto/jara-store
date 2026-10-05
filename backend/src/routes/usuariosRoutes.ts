import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getUsuarios,
  getUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  loginUsuario,
} from "../controllers/usuariosController";

const router = Router();

router.post("/login", loginUsuario);
router.get("/", authMiddleware, getUsuarios);

router.get("/:id", authMiddleware, getUsuario);
router.post("/", crearUsuario);
router.put("/:id", authMiddleware, actualizarUsuario);
router.delete("/:id", authMiddleware, eliminarUsuario);

export default router;
