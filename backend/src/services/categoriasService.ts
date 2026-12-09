import { prisma } from "../config/prisma";
import { CrearCategoriaDTO, ActualizarCategoriaDTO } from "../validations/categoriasValidation";

export const obtenerCategoriasService = async () => {
  return prisma.categorias.findMany({
    include: {
      _count: {
        select: { productos: true },
      },
    },
    orderBy: { id: "desc" }, // lo más reciente primero: lo recién creado se ve sin cambiar de página
  });
};

export const obtenerCategoriaPorIdService = async (id: number) => {
  return prisma.categorias.findUnique({
    where: { id },
    include: {
      productos: true,
    },
  });
};

export const crearCategoriaService = async (data: CrearCategoriaDTO) => {
  return prisma.categorias.create({
    data: {
      nombre: data.nombre.trim(),
      descripcion: data.descripcion?.trim() || null,
      estado: data.estado || "activo",
    },
  });
};

export const actualizarCategoriaService = async (id: number, data: ActualizarCategoriaDTO) => {
  return prisma.categorias.update({
    where: { id },
    data: {
      ...(data.nombre !== undefined && { nombre: data.nombre.trim() }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion?.trim() || null }),
      ...(data.estado !== undefined && { estado: data.estado }),
    },
  });
};

export const eliminarCategoriaService = async (id: number) => {
  return prisma.categorias.delete({
    where: { id },
  });
};
