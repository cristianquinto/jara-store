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
import { loginUsuario } from "./controllers/usuariosController";
import { bootstrapDemoData } from "./bootstrap";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(helmet());
app.use(cors());
app.use(express.json());

// Auth
app.post("/login", loginUsuario);

// Registro de endpoints de la API

app.use("/usuarios", usuarioRoutes);
app.use("/categorias", categoriaRoutes);
app.use("/roles", rolRoutes);
app.use("/permisos", permisoRoutes);
app.use("/rol-permisos", rolPermisoRoutes);
app.use("/clientes", clienteRoutes);
app.use("/empleados", empleadoRoutes);
app.use("/productos", productoRoutes);
app.use("/inventarios", inventarioRoutes);
app.use("/ventas", ventaRoutes);
app.use("/venta-productos", ventaProductoRoutes);
app.use("/cobranzas", cobranzaRoutes);
app.use("/contabilidad", contabilidadRoutes);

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
