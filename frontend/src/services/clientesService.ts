import { localStore } from './store';
import { Cliente } from '../types';
import { createCrudService } from './crud';

export const clientesService = createCrudService<Cliente>({
  path: '/clientes',
  getLocal: () => localStore.getClientes(),
  saveLocal: (data) => localStore.saveClientes(data),
});
