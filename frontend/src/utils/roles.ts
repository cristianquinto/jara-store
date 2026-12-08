import type { Usuario } from '../types';

// Igual que el backend: solo el rol "Admin" tiene acceso completo; cualquier otro rol ve la vista de Cliente.
export function rolFromUsuario(usuario: Usuario | null): 'Admin' | 'Cliente' {
  return usuario?.roles?.nombre?.trim().toLowerCase() === 'admin' ? 'Admin' : 'Cliente';
}
