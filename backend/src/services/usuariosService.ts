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

export const obtenerUsuariosService = async () => {
  return prisma.usuarios.findMany({
    include: {
      roles: true,
    },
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