import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import { soloAdmin } from "../middlewares/rolesMiddleware";
import { limiteLogin } from "../middlewares/rateLimitMiddleware";
import {
  getUsuarios,
  getUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  loginUsuario,
} from "../controllers/usuariosController";

const router = Router();

router.post("/login", limiteLogin, loginUsuario);

// Todo lo demás de /usuarios es solo para Admin (antes POST / era público:
// cualquiera podía crearse una cuenta de Admin).
router.use(authMiddleware, soloAdmin);

router.get("/", getUsuarios);
router.get("/:id", getUsuario);
router.post("/", crearUsuario);
router.put("/:id", actualizarUsuario);
router.delete("/:id", eliminarUsuario);

export default router;
