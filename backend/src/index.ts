import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

// Importación de rutas de la API
import usuarioRoutes from "./routes/usuariosRoutes";
import categoriaRoutes from "./routes/categoriasRoutes";
import rolRoutes from "./routes/rolesRoutes";
import permisoRoutes from "./routes/permisosRoutes";
import rolPermisoRoutes from "./routes/rolPermisoRoutes";
import clienteRoutes from "./routes/clientesRoutes";
import empleadoRoutes from "./routes/empleadosRoutes";
import productoRoutes from "./routes/productosRoutes";
import inventarioRoutes from "./routes/inventariosRoutes";
import ventaRoutes from "./routes/ventasRoutes";
import ventaProductoRoutes from "./routes/ventaProductoRoutes";
import cobranzaRoutes from "./routes/cobranzasRoutes";
import contabilidadRoutes from "./routes/contabilidadRoutes";
import tiendaRoutes from "./routes/tiendaRoutes";
import { loginUsuario } from "./controllers/usuariosController";
import { authMiddleware } from "./middlewares/authMiddleware";
import { soloAdmin, lecturaLibreEscrituraAdmin } from "./middlewares/rolesMiddleware";
import { limiteLogin } from "./middlewares/rateLimitMiddleware";
import { bootstrapDemoData } from "./bootstrap";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(helmet());
app.use(cors());
app.use(express.json());

// Auth
app.post("/login", limiteLogin, loginUsuario);

// Registro de endpoints de la API

// Autorización por rol (además del authMiddleware de cada router):
// - catálogo (productos, categorías, inventario): cualquier sesión puede consultar, solo Admin modifica.
// - el resto de módulos internos: solo Admin.
// - /usuarios protege sus rutas dentro del router porque /usuarios/login es pública.
const admin = [authMiddleware, soloAdmin];
const catalogo = [authMiddleware, lecturaLibreEscrituraAdmin];

app.use("/usuarios", usuarioRoutes);
app.use("/categorias", catalogo, categoriaRoutes);
app.use("/productos", catalogo, productoRoutes);
app.use("/inventarios", catalogo, inventarioRoutes);
app.use("/roles", admin, rolRoutes);
app.use("/permisos", admin, permisoRoutes);
app.use("/rol-permisos", admin, rolPermisoRoutes);
app.use("/clientes", admin, clienteRoutes);
app.use("/empleados", admin, empleadoRoutes);
app.use("/ventas", admin, ventaRoutes);
app.use("/venta-productos", admin, ventaProductoRoutes);
app.use("/cobranzas", admin, cobranzaRoutes);
app.use("/contabilidad", admin, contabilidadRoutes);
app.use("/tienda", tiendaRoutes);

// Verificación de salud
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.listen(PORT, async () => {
  try {
    await bootstrapDemoData();
    console.log("Datos iniciales de GesCom verificados (roles y usuarios demo).");
  } catch (error) {
    console.error("No se pudieron crear los datos demo. Revisa DATABASE_URL.", error);
  }
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
