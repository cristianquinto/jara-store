import React from 'react';

interface BadgeProps {
  status: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ status, className = '' }) => {
  const norm = (status || '').toLowerCase().trim();

  let styles = 'bg-paper-3 text-ink-2 border-rule';

  if (norm === 'completed' || norm === 'activo' || norm === 'activa' || norm === 'cobrado' || norm === 'ingreso') {
    styles = 'bg-success-soft text-success border-success-edge';
  } else if (norm === 'pendiente' || norm === 'en proceso') {
    styles = 'bg-warning-soft text-warning border-warning-edge';
  } else if (norm === 'inactivo' || norm === 'anulada' || norm === 'vencido' || norm === 'egreso') {
    styles = 'bg-error-soft text-error border-error-edge';
  } else if (norm === 'admin') {
    styles = 'bg-paper-3 text-marca border-rule-2';
  } else if (norm === 'cliente') {
    styles = 'bg-paper-3 text-ink-2 border-rule';
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap ${styles} ${className}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};
