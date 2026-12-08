import axios from 'axios';
import api from './api';
import { Usuario } from '../types';
import { apiMessage, isNetworkError } from '../utils/http';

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
  const rolNombre = raw.roles?.nombre || raw.rol || 'Admin';
  return {
    ...raw,
    roles: raw.roles || {
      id: raw.rolId,
      nombre: rolNombre,
      estado: 'activo',
    },
  };
}

function demoUser(email: string): AuthResponse {
  const isClient = email.toLowerCase().includes('cliente');
  const rolId = isClient ? 2 : 1;
  const usuario: Usuario = {
    id: rolId,
    nombre: isClient ? 'Cliente Demo GesCom' : 'Administrador GesCom',
    email,
    rolId,
    estado: 'activo',
    roles: {
      id: rolId,
      nombre: isClient ? 'Cliente' : 'Admin',
      descripcion: isClient ? 'Acceso de cliente' : 'Administrador total',
      estado: 'activo',
    },
  };
  return { token: `demo-jwt-token-${Date.now()}`, usuario };
}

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
      if (!isNetworkError(error) && axios.isAxiosError(error) && error.response) {
        throw new Error(apiMessage(error, 'Credenciales inválidas'), { cause: error });
      }
      const demo = demoUser(credentials.email);
      localStorage.setItem('token', demo.token);
      localStorage.setItem('usuario', JSON.stringify(demo.usuario));
      return demo;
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
      if (!stored || !token || token.startsWith('session-default')) return null;
      return JSON.parse(stored) as Usuario;
    } catch {
      return null;
    }
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    return !!token && !token.startsWith('session-default');
  },
};
