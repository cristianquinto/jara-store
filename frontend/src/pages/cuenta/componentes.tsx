/* eslint-disable react-refresh/only-export-components -- piezas pequeñas compartidas por las páginas de Mi cuenta */
import React from 'react';

export const claseCampo = (conError: boolean) =>
  `campo${conError ? ' border-error' : ''}`;

// Campo de formulario con etiqueta asociada, marca de obligatorio, ayuda y mensaje de error accesibles.
export const Campo: React.FC<{
  id: string;
  etiqueta: string;
  obligatorio?: boolean;
  error?: string;
  ayuda?: string;
  children: React.ReactElement<{ 'aria-invalid'?: boolean; 'aria-describedby'?: string }>;
}> = ({ id, etiqueta, obligatorio, error, ayuda, children }) => {
  const descripcion = error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined;
  return (
    <div>
      <label htmlFor={id} className="etiqueta">
        {etiqueta}
        {obligatorio && (
          <span className="text-error ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {React.cloneElement(children, { 'aria-invalid': !!error, 'aria-describedby': descripcion })}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-error font-medium">
          {error}
        </p>
      ) : ayuda ? (
        <p id={`${id}-ayuda`} className="mt-1 text-xs text-muted">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
};

// Cómo ve el comprador el estado de su compra.
export const ESTADO_COMPRA: Record<string, { texto: string; clase: string }> = {
  pendiente: { texto: 'En proceso', clase: 'bg-warning-soft text-warning border-warning-edge' },
  activa: { texto: 'Completada', clase: 'bg-success-soft text-success border-success-edge' },
  anulada: { texto: 'Cancelada', clase: 'bg-paper-3 text-ink-2 border-rule' },
};

export const METODO_PAGO: Record<string, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia bancaria',
  tarjeta: 'Tarjeta',
  credito: 'Crédito',
};

export const EstadoCompra: React.FC<{ estado: string }> = ({ estado }) => {
  const e = ESTADO_COMPRA[estado.toLowerCase()] ?? { texto: estado, clase: 'bg-paper-3 text-ink-2 border-rule' };
  return <span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-medium ${e.clase}`}>{e.texto}</span>;
};
