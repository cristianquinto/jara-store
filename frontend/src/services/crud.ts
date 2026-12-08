import api from './api';

// Servicio CRUD genérico contra la API. No hay copia local: si el servidor no responde,
// el error llega a la página y se muestra, en vez de simular que se guardó.
export function createCrudService<T extends { id: number }>(config: {
  path: string;
  normalize?: (item: T) => T;
}) {
  const normalize = config.normalize || ((item: T) => item);

  return {
    async getAll(): Promise<T[]> {
      const res = await api.get<T[]>(config.path);
      return Array.isArray(res.data) ? res.data.map(normalize) : [];
    },

    async getById(id: number): Promise<T> {
      const res = await api.get<T>(`${config.path}/${id}`);
      return normalize(res.data);
    },

    async create(payload: unknown): Promise<T> {
      const res = await api.post<T>(config.path, payload);
      return normalize(res.data);
    },

    async update(id: number, payload: unknown): Promise<T> {
      const res = await api.put<T>(`${config.path}/${id}`, payload);
      return normalize(res.data);
    },

    async delete(id: number): Promise<void> {
      await api.delete(`${config.path}/${id}`);
    },
  };
}
