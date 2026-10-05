import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  getEmpleados,
  getEmpleado,
  crearEmpleado,
  actualizarEmpleado,
  eliminarEmpleado,
} from "../controllers/empleadosController";

const router = Router();

router.get("/", authMiddleware, getEmpleados);
router.get("/:id", authMiddleware, getEmpleado);
router.post("/", authMiddleware, crearEmpleado);
router.put("/:id", authMiddleware, actualizarEmpleado);
router.delete("/:id", authMiddleware, eliminarEmpleado);

export default router;
