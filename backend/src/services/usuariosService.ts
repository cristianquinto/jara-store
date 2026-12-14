import { prisma } from "../config/prisma";
import bcrypt from "bcryptjs";

export interface CrearUsuarioInput {
  nombre: string;
  email: string;
  contrase_a: string;
  rolId: number;
}

export interface ActualizarUsuarioInput {
  nombre?: string;
  email?: string;
  contrase_a?: string;
  rolId?: number;
  estado?: string;
}

/** Un usuario solo puede recibir un rol que exista y esté activo. Devuelve el mensaje de error o null. */
export const revisarRolAsignableService = async (rolId: number): Promise<string | null> => {
  const rol = await prisma.roles.findUnique({ where: { id: rolId }, select: { estado: true } });
  if (!rol) return "El rol especificado no existe";
  if (rol.estado.trim().toLowerCase() !== "activo") return "No se puede asignar un rol inactivo a un usuario";
  return null;
};

export const obtenerUsuariosService = async () => {
  return prisma.usuarios.findMany({
    include: {
      roles: true,
    },
    orderBy: { id: "desc" }, // lo más reciente primero: lo recién creado se ve sin cambiar de página
  });
};

export const obtenerUsuarioPorIdService = async (id: number) => {
  return prisma.usuarios.findUnique({
    where: { id },
    include: {
      roles: true,
      clientes: true,
      empleados: true,
    },
  });
};

export const crearUsuarioService = async (data: CrearUsuarioInput) => {
  const hash = await bcrypt.hash(data.contrase_a, 10);
  return prisma.usuarios.create({
    data: {
      ...data,
      contrase_a: hash,
    },
  });
};

export const actualizarUsuarioService = async (id: number, data: ActualizarUsuarioInput) => {
  const dataToUpdate: any = { ...data };
  if (data.contrase_a) {
    dataToUpdate.contrase_a = await bcrypt.hash(data.contrase_a, 10);
  }

  return prisma.usuarios.update({
    where: { id },
    data: dataToUpdate,
  });
};

export const eliminarUsuarioService = async (id: number) => {
  return prisma.usuarios.delete({
    where: { id },
  });
};

// Única consulta que trae el hash: la usa el login para comparar la contraseña.
export const buscarUsuarioParaLoginService = async (email: string) => {
  return prisma.usuarios.findUnique({
    where: { email },
    omit: { contrase_a: false },
    include: {
      roles: true,
    },
  });
};
type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/**
 * Borra el usuario de un correo si ya no está ligado a ningún cliente ni empleado.
 * Se usa al eliminar un cliente o empleado, para que no queden cuentas sueltas.
 * Nunca borra la cuenta de quien está haciendo la operación.
 */
export const eliminarUsuarioSiQuedaSuelto = async (tx: Tx, email: string, idQuienBorra?: number) => {
  const usuario = await tx.usuarios.findUnique({
    where: { email },
    select: { id: true, clientes: { select: { id: true } }, empleados: { select: { id: true } } },
  });
  if (!usuario || usuario.clientes || usuario.empleados || usuario.id === idQuienBorra) return false;
  await tx.usuarios.delete({ where: { id: usuario.id } });
  return true;
};
