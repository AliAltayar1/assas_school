import React, { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-md', dismissOnBackdrop = true }) {
  const dialogRef = useRef(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();

  useLayoutEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      dir="rtl"
      aria-labelledby={titleId}
      className="school-dialog fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-3 sm:p-4"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget && event.button === 0;
      }}
      onPointerCancel={() => { pressedBackdrop.current = false; }}
      onClick={(event) => {
        if (dismissOnBackdrop && pressedBackdrop.current && event.target === event.currentTarget) onClose();
        pressedBackdrop.current = false;
      }}
    >
      <div className={`flex max-h-full min-w-0 w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl`}>
        <div className="flex shrink-0 items-center justify-between gap-3 bg-slate-900 px-4 py-3 text-white sm:px-6">
          <h3 id={titleId} className="min-w-0 break-words text-sm font-bold leading-relaxed sm:text-base">{title}</h3>
          <button type="button" onClick={onClose} className="shrink-0 rounded-lg p-2 text-slate-300 hover:text-white" aria-label="إغلاق">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 overflow-auto overscroll-contain p-4 sm:p-6">{children}</div>
      </div>
    </dialog>
  );
}
