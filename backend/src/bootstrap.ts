import bcrypt from "bcryptjs";
import { prisma } from "./config/prisma";
import { asegurarEmpleadoTienda } from "./services/tiendaService";

async function ensureRole(nombre: string, descripcion: string) {
  const existing = await prisma.roles.findFirst({
    where: { nombre: { equals: nombre, mode: "insensitive" } },
  });
  if (existing) return existing;
  return prisma.roles.create({
    data: { nombre, descripcion, estado: "activo" },
  });
}

async function ensureUsuario(params: {
  nombre: string;
  email: string;
  password: string;
  rolId: number;
}) {
  const existing = await prisma.usuarios.findUnique({ where: { email: params.email } });
  if (existing) return existing;
  const hash = await bcrypt.hash(params.password, 10);
  return prisma.usuarios.create({
    data: {
      nombre: params.nombre,
      email: params.email,
      contrase_a: hash,
      rolId: params.rolId,
      estado: "activo",
      created_at: new Date(),
    },
  });
}

const EN_PRODUCCION = process.env.NODE_ENV === "production";

const CUENTAS_DEMO = [
  { email: "admin@gescom.com", password: "admin123" },
  { email: "cliente@gescom.com", password: "cliente123" },
];

// En producción no se crean cuentas demo. El primer Admin sale de ADMIN_EMAIL / ADMIN_PASSWORD.
async function asegurarAdminInicial(adminRolId: number) {
  const hayAdmin = await prisma.usuarios.count({ where: { rolId: adminRolId, estado: "activo" } });
  if (hayAdmin > 0) return;

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 10) {
    console.warn(
      "[inicio] No hay ningún Admin activo. Define ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 10 caracteres) en .env y reinicia para crearlo."
    );
    return;
  }
  await ensureUsuario({ nombre: "Administrador", email, password, rolId: adminRolId });
  console.info(`[inicio] Se creó el Admin inicial ${email}. Ya puedes quitar ADMIN_PASSWORD del .env.`);
}

// Avisa si las cuentas demo siguen existiendo con su contraseña de ejemplo (que aparece en el código).
async function advertirCuentasDemo() {
  for (const cuenta of CUENTAS_DEMO) {
    const usuario = await prisma.usuarios.findUnique({
      where: { email: cuenta.email },
      select: { estado: true, contrase_a: true },
    });
    if (usuario?.estado === "activo" && (await bcrypt.compare(cuenta.password, usuario.contrase_a))) {
      console.warn(
        `[seguridad] La cuenta demo ${cuenta.email} sigue activa con la contraseña "${cuenta.password}". ` +
          "Cámbiala o desactívala desde el módulo Usuarios."
      );
    }
  }
}

export async function bootstrapDemoData() {
  const adminRol = await ensureRole("Admin", "Administrador total del sistema");
  const clienteRol = await ensureRole("Cliente", "Acceso de consulta para clientes");
  await ensureRole("Empleado", "Personal de la tienda: ventas, inventario, catálogo, clientes y cobranza");

  // Empleado al que se asignan las ventas de la tienda en línea
  await asegurarEmpleadoTienda();

  if (EN_PRODUCCION) {
    await asegurarAdminInicial(adminRol.id);
    await advertirCuentasDemo();
    return;
  }

  // ── Solo en desarrollo: cuentas y datos de demostración ──

  await ensureUsuario({
    nombre: "Administrador",
    email: "admin@gescom.com",
    password: "admin123",
    rolId: adminRol.id,
  });

  await ensureUsuario({
    nombre: "Cliente demo",
    email: "cliente@gescom.com",
    password: "cliente123",
    rolId: clienteRol.id,
  });

  const demoCliente = await prisma.clientes.findUnique({
    where: { email: "cliente@gescom.com" },
  });
  if (!demoCliente) {
    await prisma.clientes.create({
      data: {
        tipo_documento: "CC",
        numero_documento: "1000000001",
        nombres: "Cliente",
        apellidos: "Demo",
        email: "cliente@gescom.com",
        telefono: "+57 300 000 0001",
        ciudad: "Bogotá",
        departamento: "Cundinamarca",
        estado: "activo",
      },
    });
  }

  const demoEmpleado = await prisma.empleados.findUnique({
    where: { email: "admin@gescom.com" },
  });
  if (!demoEmpleado) {
    await prisma.empleados.create({
      data: {
        tipo_documento: "CC",
        numero_documento: "1000000002",
        nombres: "Carlos",
        apellidos: "Admin",
        email: "admin@gescom.com",
        cargo: "Administrador",
        salario: 2500,
        telefono: "+57 300 000 0002",
        ciudad: "Bogotá",
        departamento: "Cundinamarca",
        estado: "activo",
      },
    });
  }

  let categoria = await prisma.categorias.findFirst({
    where: { nombre: { equals: "General", mode: "insensitive" } },
  });
  if (!categoria) {
    categoria = await prisma.categorias.create({
      data: { nombre: "General", descripcion: "Categoría inicial", estado: "activo" },
    });
  }

  const productoDemo = await prisma.productos.findFirst({
    where: { referencia: "REF-DEMO-01" },
  });
  if (!productoDemo) {
    const creado = await prisma.productos.create({
      data: {
        nombreProducto: "Producto Demo",
        referencia: "REF-DEMO-01",
        categoriaId: categoria.id,
        descripcion: "Artículo de demostración para ventas",
        precio: 25.5,
        stock: 40,
        estado: "activo",
      },
    });
    await prisma.inventarios.create({
      data: {
        productoId: creado.id,
        estado: "activo",
        precio_compra: 12,
        precio_venta: 25.5,
        cantidad: 40,
      },
    });
  }
}
