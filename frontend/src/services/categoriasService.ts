import { Categoria } from '../types';
import { createCrudService } from './crud';

export const categoriasService = createCrudService<Categoria>({
  path: '/categorias',
});
