import React, { useState } from 'react';
import { Shirt } from 'lucide-react';

interface Props {
  src: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
  /** La imagen principal de la página (la primera que se ve): se carga de inmediato y con prioridad. */
  prioridad?: boolean;
}

/** Imagen con fondo neutro de respaldo si no hay URL o si la imagen no carga. */
export const ImagenProducto: React.FC<Props> = ({ src, alt, className = '', iconClassName = 'w-16 h-16', prioridad = false }) => {
  const [fallida, setFallida] = useState<string | null>(null);

  if (!src || fallida === src) {
    return (
      <div className={`flex items-center justify-center bg-paper-3 text-rule-2 ${className}`} role="img" aria-label={alt}>
        <Shirt className={iconClassName} strokeWidth={1.2} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={prioridad ? 'eager' : 'lazy'}
      fetchPriority={prioridad ? 'high' : 'auto'}
      onError={() => setFallida(src)}
      className={`object-cover ${className}`}
    />
  );
};
