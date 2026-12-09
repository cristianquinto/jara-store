import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

const maxWidthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
};

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, subtitle, children, maxWidth = 'lg' }) => {
  const tituloId = useId();
  const ventanaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Al abrir, el foco entra a la ventana (y vuelve a donde estaba al cerrarla).
  useEffect(() => {
    if (!isOpen) return;
    const anterior = document.activeElement as HTMLElement | null;
    ventanaRef.current?.focus();
    return () => anterior?.focus?.();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[400] overflow-y-auto">
      <div className="fixed inset-0 bg-scrim" onClick={onClose} />

      {/* `relative` pone la ventana por encima del fondo (que es `fixed`): sin él, el fondo
          tapaba el formulario y cualquier clic dentro lo cerraba. */}
      <div className="relative flex min-h-full items-center justify-center p-4 pointer-events-none">
        <div
          ref={ventanaRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={tituloId}
          className={`modal-entrada pointer-events-auto w-full ${maxWidthClasses[maxWidth]} rounded-xl bg-paper text-left shadow-overlay focus-visible:outline-none`}
        >
          <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-rule">
            <div className="min-w-0">
              <h2 id={tituloId} className="text-lg font-bold text-ink">
                {title}
              </h2>
              {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
            </div>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="boton-icono -mr-2 shrink-0">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="px-6 py-5 max-h-[75dvh] overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>
  );
};
