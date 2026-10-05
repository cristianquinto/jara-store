import {
  Categoria,
  Producto,
  Inventario,
  Cliente,
  Empleado,
  Venta,
  Contabilidad,
  Cobranza,
  Usuario,
  Rol,
  Permiso,
} from '../types';
import {
  initialCategorias,
  initialProductos,
  initialInventarios,
  initialClientes,
  initialEmpleados,
  initialVentas,
  initialContabilidad,
  initialCobranzas,
  initialUsuarios,
  initialRoles,
} from './mockData';

// Claves de localStorage
const STORAGE_KEYS = {
  CATEGORIAS: 'gescom_categorias',
  PRODUCTOS: 'gescom_productos',
  INVENTARIOS: 'gescom_inventarios',
  CLIENTES: 'gescom_clientes',
  EMPLEADOS: 'gescom_empleados',
  VENTAS: 'gescom_ventas',
  CONTABILIDAD: 'gescom_contabilidad',
  COBRANZAS: 'gescom_cobranzas',
  USUARIOS: 'gescom_usuarios',
  ROLES: 'gescom_roles',
  PERMISOS: 'gescom_permisos',
};

// Carga o inicializa
function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(item) as T;
  } catch (e) {
    console.warn(`Error reading localStorage for key ${key}:`, e);
    return fallback;
  }
}

function setStored<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`Error saving localStorage for key ${key}:`, e);
  }
}

export const localStore = {
  // Categorias
  getCategorias: (): Categoria[] => getStored(STORAGE_KEYS.CATEGORIAS, initialCategorias),
  saveCategorias: (data: Categoria[]) => setStored(STORAGE_KEYS.CATEGORIAS, data),

  // Productos
  getProductos: (): Producto[] => getStored(STORAGE_KEYS.PRODUCTOS, initialProductos),
  saveProductos: (data: Producto[]) => setStored(STORAGE_KEYS.PRODUCTOS, data),

  // Inventarios
  getInventarios: (): Inventario[] => getStored(STORAGE_KEYS.INVENTARIOS, initialInventarios),
  saveInventarios: (data: Inventario[]) => setStored(STORAGE_KEYS.INVENTARIOS, data),

  // Clientes
  getClientes: (): Cliente[] => getStored(STORAGE_KEYS.CLIENTES, initialClientes),
  saveClientes: (data: Cliente[]) => setStored(STORAGE_KEYS.CLIENTES, data),

  // Empleados
  getEmpleados: (): Empleado[] => getStored(STORAGE_KEYS.EMPLEADOS, initialEmpleados),
  saveEmpleados: (data: Empleado[]) => setStored(STORAGE_KEYS.EMPLEADOS, data),

  // Ventas
  getVentas: (): Venta[] => getStored(STORAGE_KEYS.VENTAS, initialVentas),
  saveVentas: (data: Venta[]) => setStored(STORAGE_KEYS.VENTAS, data),

  // Contabilidad
  getContabilidad: (): Contabilidad[] => getStored(STORAGE_KEYS.CONTABILIDAD, initialContabilidad),
  saveContabilidad: (data: Contabilidad[]) => setStored(STORAGE_KEYS.CONTABILIDAD, data),

  // Cobranzas
  getCobranzas: (): Cobranza[] => getStored(STORAGE_KEYS.COBRANZAS, initialCobranzas),
  saveCobranzas: (data: Cobranza[]) => setStored(STORAGE_KEYS.COBRANZAS, data),

  // Usuarios
  getUsuarios: (): Usuario[] => getStored(STORAGE_KEYS.USUARIOS, initialUsuarios),
  saveUsuarios: (data: Usuario[]) => setStored(STORAGE_KEYS.USUARIOS, data),

  // Roles
  getRoles: (): Rol[] => getStored(STORAGE_KEYS.ROLES, initialRoles),
  saveRoles: (data: Rol[]) => setStored(STORAGE_KEYS.ROLES, data),

  getPermisos: (): Permiso[] => getStored(STORAGE_KEYS.PERMISOS, []),
  savePermisos: (data: Permiso[]) => setStored(STORAGE_KEYS.PERMISOS, data),

  // Reset al estado inicial
  resetAll: () => {
    localStorage.removeItem(STORAGE_KEYS.CATEGORIAS);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTOS);
    localStorage.removeItem(STORAGE_KEYS.INVENTARIOS);
    localStorage.removeItem(STORAGE_KEYS.CLIENTES);
    localStorage.removeItem(STORAGE_KEYS.EMPLEADOS);
    localStorage.removeItem(STORAGE_KEYS.VENTAS);
    localStorage.removeItem(STORAGE_KEYS.CONTABILIDAD);
    localStorage.removeItem(STORAGE_KEYS.COBRANZAS);
    localStorage.removeItem(STORAGE_KEYS.USUARIOS);
    localStorage.removeItem(STORAGE_KEYS.ROLES);
    localStorage.removeItem(STORAGE_KEYS.PERMISOS);
  },
};
