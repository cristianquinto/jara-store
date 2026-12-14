import { prisma } from "../config/prisma";
import { CrearRolDTO, ActualizarRolDTO } from "../validations/rolesValidation";
import { ROLES } from "../middlewares/rolesMiddleware";

// Los roles del sistema se reconocen por su nombre (permisos, alta de clientes y empleados).
const NOMBRES_RESERVADOS = Object.values(ROLES).map((n) => n.toLowerCase());
const esRolDelSistema = (nombre: string) => NOMBRES_RESERVADOS.includes(nombre.trim().toLowerCase());

/**
 * Revisa que el nombre de un rol se pueda usar. Al editar, idExcluir es el propio rol.
 * - Admin, Empleado y Cliente no se pueden renombrar: si cambiaran de nombre, quienes los tienen
 *   perderían sus accesos y el servidor crearía otro rol vacío con el nombre original al reiniciar.
 * - Ningún otro rol puede tener el mismo nombre (sin distinguir mayúsculas) ni usar uno de esos tres.
 * Devuelve el mensaje de error, o null si el nombre es válido.
 */
export const revisarNombreRolService = async (nombre: string, idExcluir?: number): Promise<string | null> => {
  const limpio = nombre.trim();

  if (idExcluir) {
    const actual = await prisma.roles.findUnique({ where: { id: idExcluir }, select: { nombre: true } });
    if (actual && esRolDelSistema(actual.nombre)) {
      // Puede guardarse con su mismo nombre (p. ej. al editar la descripción), pero no con otro.
      return actual.nombre.trim() === limpio
        ? null
        : `El rol "${actual.nombre.trim()}" es un rol del sistema y no se puede renombrar`;
    }
  }

  const existe = await prisma.roles.findFirst({
    where: { nombre: { equals: limpio, mode: "insensitive" }, ...(idExcluir ? { NOT: { id: idExcluir } } : {}) },
    select: { id: true },
  });
  if (existe) return "Ya existe un rol con ese nombre";

  if (esRolDelSistema(limpio)) return `El nombre "${limpio}" está reservado para un rol del sistema`;
  return null;
};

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
