import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getClientes,
  getCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
} from "../controllers/clientesController";

const router = Router();

router.get("/", authMiddleware, getClientes);
router.get("/:id", authMiddleware, getCliente);
router.post("/", authMiddleware, crearCliente);
router.put("/:id", authMiddleware, actualizarCliente);
router.delete("/:id", authMiddleware, eliminarCliente);

export default router;
