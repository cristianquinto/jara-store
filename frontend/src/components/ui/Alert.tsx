import React from 'react';
import { AlertCircle } from 'lucide-react';

export const Alert: React.FC<{ message?: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200/60 flex items-start gap-2.5 text-xs text-rose-700">
      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
      <span>{message}</span>
    </div>
  );
};
