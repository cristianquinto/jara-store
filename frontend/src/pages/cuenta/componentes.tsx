/* eslint-disable react-refresh/only-export-components -- piezas pequeñas compartidas por las páginas de Mi cuenta */
import React from 'react';

export const claseCampo = (conError: boolean) =>
  `block w-full px-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-marca/30 focus:border-marca transition-colors ${
    conError ? 'border-rose-300 bg-rose-50/30' : 'border-slate-200'
  }`;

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
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1.5">
        {etiqueta}
        {obligatorio && (
          <span className="text-rose-600 ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {React.cloneElement(children, { 'aria-invalid': !!error, 'aria-describedby': descripcion })}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-rose-600 font-medium">
          {error}
        </p>
      ) : ayuda ? (
        <p id={`${id}-ayuda`} className="mt-1 text-xs text-slate-500">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
};

// Cómo ve el comprador el estado de su compra.
export const ESTADO_COMPRA: Record<string, { texto: string; clase: string }> = {
  pendiente: { texto: 'En proceso', clase: 'bg-amber-50 text-amber-800 border-amber-200' },
  activa: { texto: 'Completada', clase: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  anulada: { texto: 'Cancelada', clase: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const METODO_PAGO: Record<string, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia bancaria',
  tarjeta: 'Tarjeta',
  credito: 'Crédito',
};

export const EstadoCompra: React.FC<{ estado: string }> = ({ estado }) => {
  const e = ESTADO_COMPRA[estado.toLowerCase()] ?? { texto: estado, clase: 'bg-slate-100 text-slate-600 border-slate-200' };
  return <span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-semibold ${e.clase}`}>{e.texto}</span>;
};
