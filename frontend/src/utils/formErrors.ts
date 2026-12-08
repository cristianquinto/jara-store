import type { FieldErrors, FieldValues } from 'react-hook-form';

// Devuelve el primer mensaje de validación de un formulario, también dentro de listas
// (p. ej. los ítems de una venta), para mostrarlo en una sola alerta.
export function primerErrorDeFormulario<T extends FieldValues>(errors: FieldErrors<T>): string | null {
  const buscar = (nodo: unknown): string | null => {
    if (!nodo || typeof nodo !== 'object') return null;
    const { message } = nodo as { message?: unknown };
    if (typeof message === 'string' && message) return message;
    for (const [clave, valor] of Object.entries(nodo)) {
      if (clave === 'ref') continue;
      const encontrado = buscar(valor);
      if (encontrado) return encontrado;
    }
    return null;
  };
  return buscar(errors);
}
