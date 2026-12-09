import React from 'react';

export interface Cifra {
  etiqueta: string;
  valor: React.ReactNode;
  detalle?: React.ReactNode;
  /** Tono del valor: solo para cifras que expresan un estado (un balance negativo, por ejemplo). */
  tono?: 'normal' | 'exito' | 'error';
}

const TONO = { normal: 'text-ink', exito: 'text-success', error: 'text-error' } as const;

// Fila de cifras del negocio: cada una es un número y su etiqueta, separadas por reglas finas.
// Sin íconos ni tarjetas: el número es lo que se lee.
export const Cifras: React.FC<{ cifras: Cifra[]; tamano?: 'grande' | 'normal'; className?: string }> = ({
  cifras,
  tamano = 'grande',
  className = '',
}) => (
  <dl
    className={`grid grid-cols-2 border-t border-ink ${
      cifras.length >= 4 ? 'lg:grid-cols-4' : cifras.length === 3 ? 'md:grid-cols-3' : ''
    } ${className}`}
  >
    {cifras.map((c, i) => (
      <div
        key={c.etiqueta}
        className={`min-w-0 py-4 pr-4 border-b border-rule ${i % 2 === 1 ? 'pl-4 border-l' : ''} ${
          cifras.length >= 4 ? `lg:border-l ${i % 4 === 0 ? 'lg:pl-0 lg:border-l-0' : 'lg:pl-4'}` : ''
        } ${cifras.length === 3 ? `md:border-l ${i === 0 ? 'md:pl-0 md:border-l-0' : 'md:pl-4'}` : ''} border-rule`}
      >
        <dt className="text-sm text-muted">{c.etiqueta}</dt>
        <dd
          className={`num mt-1 font-bold leading-tight ${tamano === 'grande' ? 'text-2xl' : 'text-lg'} ${
            TONO[c.tono ?? 'normal']
          }`}
        >
          {c.valor}
        </dd>
        {c.detalle && <dd className="mt-1 text-xs text-muted">{c.detalle}</dd>}
      </div>
    ))}
  </dl>
);
