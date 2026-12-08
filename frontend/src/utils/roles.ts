import type { Usuario } from '../types';

export type Rol = 'Admin' | 'Empleado' | 'Cliente';

// Igual que el backend: el rol se toma del nombre en la tabla `roles`.
// Cualquier rol desconocido se trata como Cliente (el de menos privilegios).
export function rolFromUsuario(usuario: Usuario | null): Rol {
  const nombre = usuario?.roles?.nombre?.trim().toLowerCase();
  if (nombre === 'admin') return 'Admin';
  if (nombre === 'empleado') return 'Empleado';
  return 'Cliente';
}

// Personal de la tienda (Admin y Empleado): opera ventas, inventario, catálogo, clientes y cobranza.
export const ROLES_PERSONAL: Rol[] = ['Admin', 'Empleado'];

// Página a la que va cada rol al iniciar sesión.
export function rutaInicio(rol: Rol): string {
  if (rol === 'Admin') return '/dashboard';
  if (rol === 'Empleado') return '/ventas';
  return '/mi-cuenta/pedidos';
}
