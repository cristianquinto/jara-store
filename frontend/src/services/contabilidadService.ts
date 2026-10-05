import { localStore } from './store';
import { Contabilidad } from '../types';
import { createCrudService } from './crud';
import { toNumber } from '../utils/format';

export const contabilidadService = createCrudService<Contabilidad>({
  path: '/contabilidad',
  getLocal: () => localStore.getContabilidad(),
  saveLocal: (data) => localStore.saveContabilidad(data),
  normalize: (item) => ({
    ...item,
    monto: toNumber(item.monto),
  }),
});
