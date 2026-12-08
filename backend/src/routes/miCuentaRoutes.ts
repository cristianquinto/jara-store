import { Router } from "express";
import {
  actualizarPerfil,
  cambiarContrasena,
  getCompra,
  getCompras,
  getPedidos,
  getPerfil,
} from "../controllers/miCuentaController";

// Montado tras authMiddleware en index.ts. Cada ruta trabaja solo con los datos del usuario autenticado.
const router = Router();

router.get("/perfil", getPerfil);
router.put("/perfil", actualizarPerfil);
router.put("/contrasena", cambiarContrasena);
router.get("/pedidos", getPedidos);
router.get("/compras", getCompras);
router.get("/compras/:id", getCompra);

export default router;
