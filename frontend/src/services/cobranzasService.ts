import { Cobranza } from '../types';
import { createCrudService } from './crud';
import { toNumber } from '../utils/format';

export const cobranzasService = createCrudService<Cobranza>({
  path: '/cobranzas',
  normalize: (item) => ({
    ...item,
    monto: toNumber(item.monto),
  }),
});
