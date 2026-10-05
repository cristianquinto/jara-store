import { localStore } from './store';
import { Permiso } from '../types';
import { createCrudService } from './crud';

export const permisosService = createCrudService<Permiso>({
  path: '/permisos',
  getLocal: () => localStore.getPermisos(),
  saveLocal: (data) => localStore.savePermisos(data),
});
