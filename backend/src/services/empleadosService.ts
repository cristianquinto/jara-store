import { randomBytes } from "crypto";
import { prisma } from "../config/prisma";
import { crearUsuarioService, eliminarUsuarioSiQuedaSuelto } from "./usuariosService";
import { CrearEmpleadoDTO, ActualizarEmpleadoDTO } from "../validations/empleadosValidation";

export const obtenerEmpleadosService = async () => {
  return prisma.empleados.findMany({
    include: {
      usuarios: {
        select: {
          id: true,
          nombre: true,
          email: true,
          estado: true,
          roles: true,
        },
      },
      _count: {
        select: {
          ventas: true,
          contabilidad: true,
        },
      },
    },
    orderBy: { id: "asc" },
  });
};

export const obtenerEmpleadoPorIdService = async (id: number) => {
  return prisma.empleados.findUnique({
    where: { id },
    include: {
      usuarios: {
        select: {
          id: true,
          nombre: true,
          email: true,
          estado: true,
          roles: true,
        },
      },
      ventas: {
        take: 5,
        orderBy: { fecha: "desc" },
      },
      contabilidad: {
        take: 5,
        orderBy: { fecha: "desc" },
      },
    },
  });
};

export const obtenerEmpleadoPorDocumentoService = async (numero_documento: string) => {
  return prisma.empleados.findUnique({
    where: { numero_documento },
    include: {
      usuarios: true,
    },
  });
};

async function ensureUsuarioVinculado(email: string, nombre: string) {
  const existing = await prisma.usuarios.findUnique({ where: { email } });
  if (existing) return existing;

  const roles = await prisma.roles.findMany();
  const rol =
    roles.find((r) => r.nombre.toLowerCase() === "admin") || roles[0];
  if (!rol) {
    throw new Error("No existen roles en el sistema. Reinicia el backend para crear los roles demo.");
  }

  return crearUsuarioService({
    nombre: nombre.slice(0, 30),
    email,
    // Contraseña aleatoria que nadie conoce: para darle acceso al sistema, el Admin
    // le asigna una contraseña desde el módulo Usuarios. (Antes era "gescom123" para todos.)
    contrase_a: randomBytes(24).toString("hex"),
    rolId: rol.id,
  });
}

export const crearEmpleadoService = async (data: CrearEmpleadoDTO) => {
  const email = data.email.trim().toLowerCase();
  await ensureUsuarioVinculado(email, `${data.nombres} ${data.apellidos}`.trim());

  return prisma.empleados.create({
    data: {
      tipo_documento: data.tipo_documento,
      numero_documento: data.numero_documento.trim(),
      nombres: data.nombres.trim(),
      apellidos: data.apellidos.trim(),
      email,
      cargo: data.cargo.trim(),
      salario: data.salario,
      telefono: data.telefono.trim(),
      direccion: data.direccion?.trim() || null,
      ciudad: data.ciudad?.trim() || null,
      departamento: data.departamento?.trim() || null,
      estado: data.estado || "activo",
    },
    include: {
      usuarios: true,
    },
  });
};

export const actualizarEmpleadoService = async (id: number, data: ActualizarEmpleadoDTO) => {
  return prisma.empleados.update({
    where: { id },
    data: {
      ...(data.tipo_documento !== undefined && { tipo_documento: data.tipo_documento }),
      ...(data.numero_documento !== undefined && { numero_documento: data.numero_documento.trim() }),
      ...(data.nombres !== undefined && { nombres: data.nombres.trim() }),
      ...(data.apellidos !== undefined && { apellidos: data.apellidos.trim() }),
      ...(data.email !== undefined && { email: data.email.trim().toLowerCase() }),
      ...(data.cargo !== undefined && { cargo: data.cargo.trim() }),
      ...(data.salario !== undefined && { salario: data.salario }),
      ...(data.telefono !== undefined && { telefono: data.telefono.trim() }),
      ...(data.direccion !== undefined && { direccion: data.direccion?.trim() || null }),
      ...(data.ciudad !== undefined && { ciudad: data.ciudad?.trim() || null }),
      ...(data.departamento !== undefined && { departamento: data.departamento?.trim() || null }),
      ...(data.estado !== undefined && { estado: data.estado }),
    },
    include: {
      usuarios: true,
    },
  });
};

// También borra la cuenta de usuario que se creó para este registro, si no la usa nadie más.
export const eliminarEmpleadoService = async (id: number, idQuienBorra?: number) => {
  return prisma.$transaction(async (tx) => {
    const eliminado = await tx.empleados.delete({ where: { id } });
    await eliminarUsuarioSiQuedaSuelto(tx, eliminado.email, idQuienBorra);
    return eliminado;
  });
};
