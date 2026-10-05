import { prisma } from "../config/prisma";
import { CrearRolPermisoDTO, ActualizarRolPermisoDTO } from "../validations/rolPermisoValidation";

export const obtenerRolPermisosService = async () => {
  return prisma.rol_permiso.findMany({
    include: {
      roles: true,
      permisos: true,
    },
    orderBy: { id: "asc" },
  });
};

export const obtenerRolPermisoPorIdService = async (id: number) => {
  return prisma.rol_permiso.findUnique({
    where: { id },
    include: {
      roles: true,
      permisos: true,
    },
  });
};

export const obtenerPermisosPorRolIdService = async (rolId: number) => {
  return prisma.rol_permiso.findMany({
    where: { rolId },
    include: {
      permisos: true,
    },
  });
};

export const crearRolPermisoService = async (data: CrearRolPermisoDTO) => {
  return prisma.rol_permiso.create({
    data: {
      rolId: data.rolId,
      permisoId: data.permisoId,
    },
    include: {
      roles: true,
      permisos: true,
    },
  });
};

export const actualizarRolPermisoService = async (id: number, data: ActualizarRolPermisoDTO) => {
  return prisma.rol_permiso.update({
    where: { id },
    data,
    include: {
      roles: true,
      permisos: true,
    },
  });
};

export const eliminarRolPermisoService = async (id: number) => {
  return prisma.rol_permiso.delete({
    where: { id },
  });
};
