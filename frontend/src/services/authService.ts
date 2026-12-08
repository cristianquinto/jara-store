import api from './api';
import { Usuario } from '../types';
import { apiMessage } from '../utils/http';

export interface LoginCredentials {
  email: string;
  contrase_a?: string;
  password?: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

function normalizeUsuario(raw: Usuario & { rol?: string }): Usuario {
  const rolNombre = raw.roles?.nombre || raw.rol || 'Cliente';
  return {
    ...raw,
    roles: raw.roles || {
      id: raw.rolId,
      nombre: rolNombre,
      estado: 'activo',
    },
  };
}

// Las versiones anteriores guardaban sesiones simuladas sin servidor: ya no se aceptan.
const esTokenReal = (token: string) =>
  !token.startsWith('demo-jwt-token') && !token.startsWith('session-default');

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const payload = {
      email: credentials.email,
      contrase_a: credentials.contrase_a || credentials.password,
      password: credentials.password || credentials.contrase_a,
    };

    try {
      const res = await api.post<AuthResponse & { usuario: Usuario & { rol?: string } }>(
        '/login',
        payload
      );
      if (!res.data?.token) throw new Error('Respuesta de autenticación incompleta');
      const data: AuthResponse = {
        token: res.data.token,
        usuario: normalizeUsuario(res.data.usuario),
      };
      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
      return data;
    } catch (error) {
      throw new Error(apiMessage(error, 'Credenciales inválidas'), { cause: error });
    }
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  },

  getCurrentUser(): Usuario | null {
    try {
      const stored = localStorage.getItem('usuario');
      const token = localStorage.getItem('token');
      if (!stored || !token || !esTokenReal(token)) return null;
      return JSON.parse(stored) as Usuario;
    } catch {
      return null;
    }
  },

  guardarUsuario(usuario: Usuario): void {
    localStorage.setItem('usuario', JSON.stringify(usuario));
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    return !!token && esTokenReal(token);
  },
};
