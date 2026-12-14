import { prisma } from "../config/prisma";
import { CrearProductoDTO, ActualizarProductoDTO } from "../validations/productosValidation";

export const obtenerProductosService = async () => {
  return prisma.productos.findMany({
    include: {
      categorias: true,
      _count: {
        select: {
          inventarios: true,
          venta_producto: true,
        },
      },
    },
    orderBy: { id: "desc" }, // lo más reciente primero: lo recién creado se ve sin cambiar de página
  });
};

/** Catálogo público de la tienda: solo productos activos con stock y campos aptos para mostrar. */
export const obtenerProductosTiendaService = async () => {
  return prisma.productos.findMany({
    where: {
      estado: { equals: "activo", mode: "insensitive" },
      stock: { gt: 0 },
    },
    select: {
      id: true,
      nombreProducto: true,
      descripcion: true,
      precio: true,
      stock: true,
      imagenUrl: true,
      categorias: { select: { id: true, nombre: true } },
    },
    orderBy: { id: "desc" },
  });
};

export const obtenerProductoPorIdService = async (id: number) => {
  return prisma.productos.findUnique({
    where: { id },
    include: {
      categorias: true,
      inventarios: {
        orderBy: { id: "desc" },
        take: 5,
      },
    },
  });
};

export const obtenerProductoPorReferenciaService = async (referencia: string) => {
  return prisma.productos.findUnique({
    where: { referencia },
    include: {
      categorias: true,
    },
  });
};

export const crearProductoService = async (data: CrearProductoDTO) => {
  return prisma.productos.create({
    data: {
      nombreProducto: data.nombreProducto.trim(),
      referencia: data.referencia.trim(),
      categoriaId: data.categoriaId,
      descripcion: data.descripcion?.trim() || null,
      precio: data.precio,
      stock: data.stock ?? 0,
      estado: data.estado || "activo",
      imagenUrl: data.imagenUrl?.trim() || null,
    },
    include: {
      categorias: true,
    },
  });
};

export const actualizarProductoService = async (id: number, data: ActualizarProductoDTO) => {
  return prisma.productos.update({
    where: { id },
    data: {
      ...(data.nombreProducto !== undefined && { nombreProducto: data.nombreProducto.trim() }),
      ...(data.referencia !== undefined && { referencia: data.referencia.trim() }),
      ...(data.categoriaId !== undefined && { categoriaId: data.categoriaId }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion?.trim() || null }),
      ...(data.precio !== undefined && { precio: data.precio }),
      ...(data.stock !== undefined && { stock: data.stock }),
      ...(data.estado !== undefined && { estado: data.estado }),
      ...(data.imagenUrl !== undefined && { imagenUrl: data.imagenUrl?.trim() || null }),
    },
    include: {
      categorias: true,
    },
  });
};

export const eliminarProductoService = async (id: number) => {
  return prisma.productos.delete({
    where: { id },
  });
};

/**
 * Nombre o referencia que ya usa otro producto, sin distinguir mayúsculas ("Jean Slim" = "jean slim").
 * La base de datos solo impide duplicados exactos. Devuelve el mensaje de error, o null si está libre.
 */
export const buscarProductoDuplicadoService = async (
  datos: { nombreProducto?: string; referencia?: string },
  idExcluir?: number
): Promise<string | null> => {
  const otroProducto = idExcluir ? { NOT: { id: idExcluir } } : {};
  if (datos.nombreProducto) {
    const existe = await prisma.productos.findFirst({
      where: { nombreProducto: { equals: datos.nombreProducto.trim(), mode: "insensitive" }, ...otroProducto },
      select: { id: true },
    });
    if (existe) return "Ya existe un producto con ese nombre";
  }
  if (datos.referencia) {
    const existe = await prisma.productos.findFirst({
      where: { referencia: { equals: datos.referencia.trim(), mode: "insensitive" }, ...otroProducto },
      select: { id: true },
    });
    if (existe) return "Ya existe un producto con esa referencia";
  }
  return null;
};
