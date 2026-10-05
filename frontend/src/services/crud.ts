import api from './api';
import { fetchCollection, mutateOrLocal } from '../utils/http';

export function createCrudService<T extends { id: number }>(config: {
  path: string;
  getLocal: () => T[];
  saveLocal: (items: T[]) => void;
  normalize?: (item: T) => T;
}) {
  const normalize = config.normalize || ((item: T) => item);

  return {
    async getAll(): Promise<T[]> {
      const data = await fetchCollection<T>(config.path, config.getLocal);
      const normalized = data.map(normalize);
      config.saveLocal(normalized);
      return normalized;
    },

    async getById(id: number): Promise<T | null> {
      try {
        const res = await api.get<T>(`${config.path}/${id}`);
        return normalize(res.data);
      } catch {
        return config.getLocal().find((item) => item.id === id) || null;
      }
    },

    async create(payload: unknown): Promise<T> {
      return mutateOrLocal(
        async () => {
          const res = await api.post<T>(config.path, payload);
          const created = normalize(res.data);
          config.saveLocal([created, ...config.getLocal().filter((i) => i.id !== created.id)]);
          return created;
        },
        () => {
          const current = config.getLocal();
          const created = normalize({
            ...(payload as T),
            id: Math.max(0, ...current.map((i) => Number(i.id) || 0)) + 1,
          });
          config.saveLocal([created, ...current]);
          return created;
        }
      );
    },

    async update(id: number, payload: unknown): Promise<T> {
      return mutateOrLocal(
        async () => {
          const res = await api.put<T>(`${config.path}/${id}`, payload);
          const updated = normalize(res.data);
          config.saveLocal(config.getLocal().map((item) => (item.id === id ? updated : item)));
          return updated;
        },
        () => {
          const current = config.getLocal();
          const updatedList = current.map((item) =>
            item.id === id ? normalize({ ...item, ...(payload as object), id } as T) : item
          );
          config.saveLocal(updatedList);
          return updatedList.find((item) => item.id === id)!;
        }
      );
    },

    async delete(id: number): Promise<void> {
      await mutateOrLocal(
        async () => {
          await api.delete(`${config.path}/${id}`);
          config.saveLocal(config.getLocal().filter((item) => item.id !== id));
          return true;
        },
        () => {
          config.saveLocal(config.getLocal().filter((item) => item.id !== id));
          return true;
        }
      );
    },
  };
}
