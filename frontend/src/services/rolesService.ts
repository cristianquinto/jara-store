import { Rol } from '../types';
import { createCrudService } from './crud';

export const rolesService = createCrudService<Rol>({
  path: '/roles',
});
