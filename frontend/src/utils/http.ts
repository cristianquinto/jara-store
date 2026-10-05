import axios, { AxiosError } from 'axios';
import api from '../services/api';

export function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}

export function apiMessage(error: unknown, fallback = 'Ocurrió un error inesperado'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { mensaje?: string; message?: string; errores?: { message?: string }[] };
    if (data?.mensaje) return data.mensaje;
    if (data?.message) return data.message;
    if (data?.errores?.[0]?.message) return data.errores[0].message;
    if (error.code === 'ECONNABORTED' || error.message.includes('Network')) {
      return 'No hay conexión con el servidor. Trabajando en modo local.';
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export async function fetchCollection<T>(
  path: string,
  fallback: () => T[]
): Promise<T[]> {
  try {
    const res = await api.get<T[]>(path);
    return Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    if (isNetworkError(error)) return fallback();
    throw error;
  }
}

export async function mutateOrLocal<T>(
  request: () => Promise<T>,
  fallback: () => T
): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (isNetworkError(error)) return fallback();
    throw error;
  }
}

export function asAxios(error: unknown): AxiosError | null {
  return axios.isAxiosError(error) ? error : null;
}

export async function runMutation<T>(
  fn: () => Promise<T>,
  setError: (message: string | null) => void
): Promise<T | null> {
  try {
    setError(null);
    return await fn();
  } catch (error) {
    setError(apiMessage(error));
    return null;
  }
}
