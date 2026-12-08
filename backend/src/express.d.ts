import type { UsuarioAutenticado } from "./middlewares/authMiddleware";

declare global {
  namespace Express {
    interface Request {
      // Lo llena authMiddleware con los datos actuales del usuario (leídos de la base).
      usuarios?: UsuarioAutenticado;
    }
  }
}
