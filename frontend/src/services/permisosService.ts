import { Permiso } from '../types';
import { createCrudService } from './crud';

export const permisosService = createCrudService<Permiso>({
  path: '/permisos',
});
