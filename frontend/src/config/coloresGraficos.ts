// Colores de datos para los gráficos. La marca es blanco y negro: las series usan una rampa de
// luminosidad de la tinta (tokens --color-serie-1 a 4 en tokens.css), asignada a cada concepto
// siempre igual, y nunca van solas: cada serie lleva su nombre en la leyenda o en la etiqueta.
// Recharts dibuja en SVG, así que se leen los valores reales de los tokens.
const token = (nombre: string, respaldo: string) => {
  if (typeof document === 'undefined') return respaldo;
  return getComputedStyle(document.documentElement).getPropertyValue(nombre).trim() || respaldo;
};

const serie = (n: 1 | 2 | 3 | 4) => token(`--color-serie-${n}`, 'currentColor');

export const colorSerie = () => ({
  ingresos: serie(1),
  egresos: serie(3),
});

// Un color fijo por método de pago (nunca por posición).
export const colorMetodoPago = (): Record<string, string> => ({
  efectivo: serie(1),
  transferencia: serie(2),
  tarjeta: serie(3),
  credito: serie(4),
});

export const colorSinCategoria = () => token('--color-rule', 'currentColor');

// Retícula y ejes de los gráficos.
export const colorReticula = () => token('--color-rule', 'currentColor');
export const colorEje = () => token('--color-muted', 'currentColor');
