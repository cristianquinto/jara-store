import React from 'react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Eliminar',
  cancelText = 'Cancelar',
  isDanger = true,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="sm">
      <p className="text-sm text-ink-2">{message}</p>
      {isDanger && <p className="text-sm text-muted mt-2">Esta acción no se puede deshacer.</p>}
      <div className="acciones-form mt-5">
        <button type="button" onClick={onClose} className="boton-sec">
          {cancelText}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={isDanger ? 'boton-peligro' : 'boton'}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};
