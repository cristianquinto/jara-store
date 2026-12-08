import React from 'react';

// Se muestra mientras se descarga el código de una página (las páginas se cargan bajo demanda).
export const CargandoPagina: React.FC = () => (
  <div className="min-h-[40vh] flex items-center justify-center" role="status" aria-label="Cargando">
    <div className="w-9 h-9 border-3 border-[#0D786A] border-t-transparent rounded-full animate-spin" />
  </div>
);
