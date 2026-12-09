import React from 'react';

export const NOMBRE_MARCA = 'The Strip Store';

interface LogoProps {
  /** "claro" = trazos blancos (para fondos oscuros); "oscuro" = trazos negros (para fondos claros). */
  variante?: 'claro' | 'oscuro';
  className?: string;
}

// Logo oficial (exportado del PDF de marca como SVG vectorial, sin fondo).
export const Logo: React.FC<LogoProps> = ({ variante = 'claro', className = 'w-12 h-12' }) => (
  <img
    src={variante === 'claro' ? '/marca/logo-blanco.svg' : '/marca/logo-negro.svg'}
    alt={NOMBRE_MARCA}
    width={48}
    height={48}
    className={`shrink-0 select-none ${className}`}
    draggable={false}
  />
);
