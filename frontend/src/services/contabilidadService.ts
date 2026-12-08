import { Contabilidad } from '../types';
import { createCrudService } from './crud';
import { toNumber } from '../utils/format';

export const contabilidadService = createCrudService<Contabilidad>({
  path: '/contabilidad',
  normalize: (item) => ({
    ...item,
    monto: toNumber(item.monto),
  }),
});
