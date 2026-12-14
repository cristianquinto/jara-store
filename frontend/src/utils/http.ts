import axios, { AxiosError } from 'axios';

export function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}

export function apiMessage(error: unknown, fallback = 'Ocurrió un error inesperado'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { mensaje?: string; message?: string; errores?: { message?: string }[] };
    // El motivo concreto (p. ej. "Ya existe…", "La contraseña debe…") va antes que el resumen
    // genérico "Datos inválidos" que acompaña a los errores de validación.
    if (data?.errores?.[0]?.message) return data.errores[0].message;
    if (data?.mensaje) return data.mensaje;
    if (data?.message) return data.message;
    if (!error.response) {
      return 'No hay conexión con el servidor. Revisa que el backend esté encendido e inténtalo de nuevo.';
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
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
