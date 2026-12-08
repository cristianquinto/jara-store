// Colores de datos para los gráficos. La marca es blanco y negro, pero las series necesitan
// tonos distinguibles (también con daltonismo): esta paleta está validada para fondo blanco.
// Cada concepto conserva su color en todos los gráficos.
export const COLOR_SERIE = {
  ingresos: '#257de0',
  egresos: '#f47230',
} as const;

// Un color fijo por método de pago (nunca por posición).
export const COLOR_METODO_PAGO: Record<string, string> = {
  efectivo: '#257de0',
  transferencia: '#f47230',
  tarjeta: '#00b894',
  credito: '#f2a600',
};

export const COLOR_SIN_CATEGORIA = '#94a3b8';
