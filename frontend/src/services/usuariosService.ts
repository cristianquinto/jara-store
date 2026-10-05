import { localStore } from './store';
import { Usuario } from '../types';
import { createCrudService } from './crud';

export const usuariosService = createCrudService<Usuario>({
  path: '/usuarios',
  getLocal: () => localStore.getUsuarios(),
  saveLocal: (data) => localStore.saveUsuarios(data),
});
