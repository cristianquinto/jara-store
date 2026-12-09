import { Empleado } from '../types';
import { createCrudService } from './crud';
import { toNumber } from '../utils/format';

export const empleadosService = createCrudService<Empleado>({
  path: '/empleados',
  normalize: (item) => ({
    ...item,
    salario: toNumber(item.salario),
  }),
});
