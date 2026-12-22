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
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-[20px] p-6 text-gray-900 backdrop:bg-brand-900/60 sm:p-8"
    >
      {open && (
        <>
          <h2 id={titleId} className="mb-4 text-2xl font-extrabold tracking-tight">
            {title}
          </h2>
          {children}
        </>
      )}
    </dialog>
  );
}
