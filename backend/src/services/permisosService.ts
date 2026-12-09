import { prisma } from "../config/prisma";
import { CrearPermisoDTO, ActualizarPermisoDTO } from "../validations/permisosValidation";

export const obtenerPermisosService = async () => {
  return prisma.permisos.findMany({
    include: {
      rol_permiso: {
        include: {
          roles: true,
        },
      },
      _count: {
        select: {
          rol_permiso: true,
        },
      },
    },
    orderBy: { id: "desc" }, // lo más reciente primero: lo recién creado se ve sin cambiar de página
  });
};

export const obtenerPermisoPorIdService = async (id: number) => {
  return prisma.permisos.findUnique({
    where: { id },
    include: {
      rol_permiso: {
        include: {
          roles: true,
        },
      },
    },
  });
};

export const crearPermisoService = async (data: CrearPermisoDTO) => {
  return prisma.permisos.create({
    data: {
      nombre: data.nombre.trim(),
      descripcion: data.descripcion?.trim() || null,
      estado: data.estado || "activo",
    },
  });
};

export const actualizarPermisoService = async (id: number, data: ActualizarPermisoDTO) => {
  return prisma.permisos.update({
    where: { id },
    data: {
      ...(data.nombre !== undefined && { nombre: data.nombre.trim() }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion?.trim() || null }),
      ...(data.estado !== undefined && { estado: data.estado }),
    },
  });
};

export const eliminarPermisoService = async (id: number) => {
  return prisma.permisos.delete({
    where: { id },
  });
};
