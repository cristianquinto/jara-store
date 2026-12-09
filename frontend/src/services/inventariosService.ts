import { Inventario } from '../types';
import { createCrudService } from './crud';
import { toNumber } from '../utils/format';

export const inventariosService = createCrudService<Inventario>({
  path: '/inventarios',
  normalize: (item) => ({
    ...item,
    precio_compra: toNumber(item.precio_compra),
    precio_venta: toNumber(item.precio_venta),
    cantidad: toNumber(item.cantidad),
  }),
});
