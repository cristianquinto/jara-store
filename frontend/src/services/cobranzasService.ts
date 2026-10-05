import { localStore } from './store';
import { Cobranza } from '../types';
import { createCrudService } from './crud';
import { toNumber } from '../utils/format';

export const cobranzasService = createCrudService<Cobranza>({
  path: '/cobranzas',
  getLocal: () => localStore.getCobranzas(),
  saveLocal: (data) => localStore.saveCobranzas(data),
  normalize: (item) => ({
    ...item,
    monto: toNumber(item.monto),
  }),
});
