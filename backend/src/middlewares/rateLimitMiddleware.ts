import { rateLimit } from "express-rate-limit";

// Nota: si el backend se publica detrás de un proxy (Nginx, Render, Railway...),
// hay que activar app.set("trust proxy", 1) para que el límite se aplique por IP real.

// Login: frena ataques de fuerza bruta. Solo cuentan los intentos fallidos.
export const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { mensaje: "Demasiados intentos de inicio de sesión. Espera 15 minutos e inténtalo de nuevo." },
});

// Pedidos de la tienda (endpoint público): evita que llenen la base de pedidos falsos
// y bloqueen el stock. 10 intentos cada 10 minutos por IP sobra para un comprador real.
export const limitePedidosTienda = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { mensaje: "Has hecho varios pedidos seguidos. Espera unos minutos antes de enviar otro." },
});
