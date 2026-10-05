import { localStore } from './store';
import { Producto } from '../types';
import { createCrudService } from './crud';
import { toNumber } from '../utils/format';

export const productosService = createCrudService<Producto>({
  path: '/productos',
  getLocal: () => localStore.getProductos(),
  saveLocal: (data) => localStore.saveProductos(data),
  normalize: (item) => ({
    ...item,
    precio: toNumber(item.precio),
    stock: toNumber(item.stock),
  }),
});
