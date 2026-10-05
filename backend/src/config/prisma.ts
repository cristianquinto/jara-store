// Carga las variables definidas en .env (ej. DATABASE_URL)
import "dotenv/config";
// Adaptador de Prisma para usar el driver "pg" en vez del motor por defecto
// (mejor rendimiento con connection pooling, ideal para entornos serverless)
import { PrismaPg } from "@prisma/adapter-pg";
// Cliente generado automáticamente a partir de schema.prisma
import { PrismaClient } from "../generated/prisma/client";
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL!});
// "prisma" es el objeto que se importa en el resto de la app
// para hacer consultas (ej: prisma.user.findMany(), prisma.post.create())
export const prisma = new PrismaClient({ adapter });
