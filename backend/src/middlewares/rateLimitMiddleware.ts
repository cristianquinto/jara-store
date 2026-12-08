import { rateLimit } from "express-rate-limit";

// Nota: si el backend se publica detrás de un proxy (Nginx, Render, Railway...),
// define TRUST_PROXY=1 en .env para que el límite se aplique por IP real (ver index.ts).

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

// Formulario de contacto (público): evita que lo usen para enviar spam al correo de la tienda.
export const limiteContacto = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { mensaje: "Enviaste varios mensajes seguidos. Espera unos minutos antes de escribir de nuevo." },
});

// Crear o recuperar la contraseña. Cada acción tiene su propio contador por IP.
// Pedir enlaces: evita usar el formulario para inundar correos ajenos.
export const limiteSolicitarAcceso = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { mensaje: "Pediste varios enlaces seguidos. Espera 15 minutos e inténtalo de nuevo." },
});

// Usar el enlace: frena intentos de adivinar tokens sin molestar a quien se equivoca al repetir la contraseña.
export const limiteRestablecer = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { mensaje: "Demasiados intentos. Espera 15 minutos e inténtalo de nuevo." },
});
