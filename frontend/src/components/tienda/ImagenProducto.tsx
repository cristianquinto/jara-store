import React, { useState } from 'react';
import { Shirt } from 'lucide-react';

interface Props {
  src: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
}

/** Imagen con fondo neutro de respaldo si no hay URL o si la imagen no carga. */
export const ImagenProducto: React.FC<Props> = ({ src, alt, className = '', iconClassName = 'w-16 h-16' }) => {
  const [fallida, setFallida] = useState<string | null>(null);

  if (!src || fallida === src) {
    return (
      <div className={`flex items-center justify-center bg-stone-100 text-stone-300 ${className}`} role="img" aria-label={alt}>
        <Shirt className={iconClassName} strokeWidth={1.2} />
      </div>
    );
  }

  return (
    <img src={src} alt={alt} loading="lazy" onError={() => setFallida(src)} className={`object-cover ${className}`} />
  );
};
