import React from 'react';

interface BadgeProps {
  status: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ status, className = '' }) => {
  const norm = (status || '').toLowerCase().trim();

  let styles = 'bg-slate-100 text-slate-700 border-slate-200';

  if (norm === 'completed' || norm === 'activo' || norm === 'activa' || norm === 'cobrado' || norm === 'ingreso') {
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
  } else if (norm === 'pendiente' || norm === 'en proceso') {
    styles = 'bg-amber-50 text-amber-700 border-amber-200/60';
  } else if (norm === 'inactivo' || norm === 'anulada' || norm === 'vencido' || norm === 'egreso') {
    styles = 'bg-rose-50 text-rose-700 border-rose-200/60';
  } else if (norm === 'admin') {
    styles = 'bg-neutral-100 text-marca border-neutral-300';
  } else if (norm === 'cliente') {
    styles = 'bg-blue-50 text-blue-700 border-blue-200';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {status}
    </span>
  );
};
