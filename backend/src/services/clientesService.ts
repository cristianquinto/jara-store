import { randomBytes } from "crypto";
import { prisma } from "../config/prisma";
import { crearUsuarioService, eliminarUsuarioSiQuedaSuelto } from "./usuariosService";
import { CrearClienteDTO, ActualizarClienteDTO } from "../validations/clientesValidation";

export const obtenerClientesService = async () => {
  return prisma.clientes.findMany({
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
          cobranzas: true,
        },
      },
    },
    orderBy: { id: "desc" }, // lo más reciente primero: lo recién creado se ve sin cambiar de página
  });
};

export const obtenerClientePorIdService = async (id: number) => {
  return prisma.clientes.findUnique({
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
      cobranzas: {
        take: 5,
        orderBy: { fecha_cobro: "desc" },
      },
    },
  });
};

export const obtenerClientePorDocumentoService = async (numero_documento: string) => {
  return prisma.clientes.findUnique({
    where: { numero_documento },
    include: {
      usuarios: true,
    },
  });
};

async function ensureUsuarioVinculado(email: string, nombre: string) {
  const existing = await prisma.usuarios.findUnique({ where: { email } });
  if (existing) return existing;

  // Siempre rol Cliente: nunca se cae a otro rol (antes, sin rol Cliente, tomaba el primero, que era Admin).
  const rol = await prisma.roles.findFirst({ where: { nombre: { equals: "Cliente", mode: "insensitive" } } });
  if (!rol) {
    throw new Error("No existe el rol Cliente. Reinicia el backend para crear los roles iniciales.");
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

export const crearClienteService = async (data: CrearClienteDTO) => {
  const email = data.email.trim().toLowerCase();
  await ensureUsuarioVinculado(email, `${data.nombres} ${data.apellidos}`.trim());

  return prisma.clientes.create({
    data: {
      tipo_documento: data.tipo_documento,
      numero_documento: data.numero_documento.trim(),
      nombres: data.nombres.trim(),
      apellidos: data.apellidos.trim(),
      email,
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

export const actualizarClienteService = async (id: number, data: ActualizarClienteDTO) => {
  return prisma.clientes.update({
    where: { id },
    data: {
      ...(data.tipo_documento !== undefined && { tipo_documento: data.tipo_documento }),
      ...(data.numero_documento !== undefined && { numero_documento: data.numero_documento.trim() }),
      ...(data.nombres !== undefined && { nombres: data.nombres.trim() }),
      ...(data.apellidos !== undefined && { apellidos: data.apellidos.trim() }),
      ...(data.email !== undefined && { email: data.email.trim().toLowerCase() }),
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
export const eliminarClienteService = async (id: number, idQuienBorra?: number) => {
  return prisma.$transaction(async (tx) => {
    const eliminado = await tx.clientes.delete({ where: { id } });
    await eliminarUsuarioSiQuedaSuelto(tx, eliminado.email, idQuienBorra);
    return eliminado;
  });
};
