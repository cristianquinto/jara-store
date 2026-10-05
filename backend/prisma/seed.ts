import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordAdmin = await bcrypt.hash("admin123", 10);
  const passwordCliente = await bcrypt.hash("cliente123", 10);

  const admin = await prisma.usuarios.upsert({
    where: { email: "admin@jarastore.com" },
    update: {},
    create: {
      nombre: "Admin",
      email: "admin@jarastore.com",
      contrase_a: passwordAdmin,
      roles: "ADMIN",
    },
  });

  const cliente = await prisma.usuarios.upsert({
    where: { email: "cliente@jarastore.com" },
    update: {},
    create: {
      nombre: "Cliente Demo",
      email: "cliente@jarastore.com",
      contrase_a: passwordCliente,
      rol: "CLIENTE",
    },
  });

  console.log("Usuarios creados:");
  console.log({ correo: admin.email, password: "admin123", rol: admin.rol });
  console.log({ correo: cliente.email, password: "cliente123", rol: cliente.rol });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });