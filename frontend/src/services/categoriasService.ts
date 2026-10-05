import { localStore } from './store';
import { Categoria } from '../types';
import { createCrudService } from './crud';

export const categoriasService = createCrudService<Categoria>({
  path: '/categorias',
  getLocal: () => localStore.getCategorias(),
  saveLocal: (data) => localStore.saveCategorias(data),
});
