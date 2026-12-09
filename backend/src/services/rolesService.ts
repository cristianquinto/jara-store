import { prisma } from "../config/prisma";
import { CrearRolDTO, ActualizarRolDTO } from "../validations/rolesValidation";

export const obtenerRolesService = async () => {
  return prisma.roles.findMany({
    include: {
      rol_permiso: {
        include: {
          permisos: true,
        },
      },
      _count: {
        select: {
          usuarios: true,
          rol_permiso: true,
        },
      },
    },
    orderBy: { id: "desc" }, // lo más reciente primero: lo recién creado se ve sin cambiar de página
  });
};

export const obtenerRolPorIdService = async (id: number) => {
  return prisma.roles.findUnique({
    where: { id },
    include: {
      rol_permiso: {
        include: {
          permisos: true,
        },
      },
      usuarios: {
        select: {
          id: true,
          nombre: true,
          email: true,
          estado: true,
        },
      },
    },
  });
};

export const crearRolService = async (data: CrearRolDTO) => {
  return prisma.roles.create({
    data: {
      nombre: data.nombre.trim(),
      descripcion: data.descripcion?.trim() || null,
      estado: data.estado || "activo",
    },
  });
};

export const actualizarRolService = async (id: number, data: ActualizarRolDTO) => {
  return prisma.roles.update({
    where: { id },
    data: {
      ...(data.nombre !== undefined && { nombre: data.nombre.trim() }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion?.trim() || null }),
      ...(data.estado !== undefined && { estado: data.estado }),
    },
  });
};

export const eliminarRolService = async (id: number) => {
  return prisma.roles.delete({
    where: { id },
  });
};
