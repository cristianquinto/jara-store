import { Cliente } from '../types';
import { createCrudService } from './crud';

export const clientesService = createCrudService<Cliente>({
  path: '/clientes',
});
