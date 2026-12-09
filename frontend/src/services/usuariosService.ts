import { Usuario } from '../types';
import { createCrudService } from './crud';

export const usuariosService = createCrudService<Usuario>({
  path: '/usuarios',
});
