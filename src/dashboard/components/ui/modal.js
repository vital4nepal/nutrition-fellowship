import React from 'react';
import { X } from 'lucide-react';

// The dialog takes focus when it opens. Escape and a click on the backdrop close it.
const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="More information"
        tabIndex={-1}
        ref={(node) => node?.focus()}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.key === 'Escape' && onClose()}
        className="relative w-full max-w-lg border border-line bg-surface p-6 pr-14 outline-none"
      >
        {children}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center text-muted hover:text-green"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default Modal;
