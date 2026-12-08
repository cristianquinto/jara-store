import React from 'react';
import { AlertCircle } from 'lucide-react';

export const Alert: React.FC<{ message?: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="mb-4 px-3.5 py-3 rounded-lg bg-error-soft border border-error-edge flex items-start gap-2.5 text-sm text-error"
    >
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
};
