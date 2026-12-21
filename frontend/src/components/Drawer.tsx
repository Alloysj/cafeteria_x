import { useEffect, useId, useRef, type PropsWithChildren } from 'react';
import { Button, IconButton } from './ui';

export function Drawer({
  open,
  onClose,
  title,
  children,
  centered = false,
}: PropsWithChildren<{
  open: boolean;
  onClose: () => void;
  title: string;
  centered?: boolean;
}>) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, [open]);
  if (!open) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={centered ? 'dialog dialog-centered' : 'dialog dialog-drawer'}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            onClose();
        }
      }}
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-5">
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        <IconButton label={`Close ${title.toLowerCase()}`} onClick={onClose}>
          ✕
        </IconButton>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
}: PropsWithChildren<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
}>) {
  return (
    <Drawer open={open} onClose={onClose} title={title} centered>
      <p className="text-slate-600">{children}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          Confirm
        </Button>
      </div>
    </Drawer>
  );
}
