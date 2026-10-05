import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getCategorias,
  getCategoria,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
} from "../controllers/categoriasController";

const router = Router();

router.get("/", authMiddleware, getCategorias);
router.get("/:id", authMiddleware, getCategoria);
router.post("/", authMiddleware, crearCategoria);
router.put("/:id", authMiddleware, actualizarCategoria);
router.delete("/:id", authMiddleware, eliminarCategoria);

export default router;
