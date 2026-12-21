import { useEffect, useId, useRef, type ReactNode } from "react";

type ModalProps = { open: boolean; title: string; onClose: () => void; children: ReactNode };

/** Accessible dialog built on the native <dialog> element (focus trap and Esc for free). */
export function Modal({ open, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal?.();
      dialog.setAttribute("open", "");
    }
    if (!open && dialog.open) {
      dialog.close?.();
      dialog.removeAttribute("open");
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-2xl rounded-xl p-6 backdrop:bg-black/50"
    >
      {open && (
        <>
          <h2 id={titleId} className="mb-4 text-2xl font-bold">
            {title}
          </h2>
          {children}
        </>
      )}
    </dialog>
  );
}
