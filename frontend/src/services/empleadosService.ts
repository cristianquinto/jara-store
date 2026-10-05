import { localStore } from './store';
import { Empleado } from '../types';
import { createCrudService } from './crud';
import { toNumber } from '../utils/format';

export const empleadosService = createCrudService<Empleado>({
  path: '/empleados',
  getLocal: () => localStore.getEmpleados(),
  saveLocal: (data) => localStore.saveEmpleados(data),
  normalize: (item) => ({
    ...item,
    salario: toNumber(item.salario),
  }),
});
