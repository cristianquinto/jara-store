import { localStore } from './store';
import { Rol } from '../types';
import { createCrudService } from './crud';

export const rolesService = createCrudService<Rol>({
  path: '/roles',
  getLocal: () => localStore.getRoles(),
  saveLocal: (data) => localStore.saveRoles(data),
});
