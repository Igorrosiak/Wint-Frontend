import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { BsThreeDots } from "react-icons/bs";

type MenuProps = { label: string; children: (close: () => void) => ReactNode; className?: string };

/**
 * The "..." of a post or comment: a button that shows a short list of actions. Escape, a click
 * elsewhere or choosing an action closes it, and focus goes back to the button.
 */
export function Menu({ label, children, className = "" }: MenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Closing by an action or by Escape puts focus back on the button, where the keyboard user left it.
  const close = () => {
    setOpen(false);
    document.getElementById(`${id}-button`)?.focus();
  };

  return (
    <div ref={root} className={`relative ${className}`}>
      <button ref={button} id={`${id}-button`} type="button" aria-label={label} aria-expanded={open} aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="grid size-10 place-items-center rounded-full text-gray-600 hover:bg-gray-100">
        <BsThreeDots aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className="absolute top-full right-0 z-30 mt-1 flex min-w-44 flex-col rounded-2xl border border-gray-200 bg-white p-1.5 shadow-lg">
          {children(close)}
        </div>
      )}
    </div>
  );
}

export function MenuItem({ onClick, danger = false, children, label }: { onClick: () => void; danger?: boolean; children: ReactNode; label?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label}
      className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium ${danger ? "text-red-700 hover:bg-red-50" : "text-gray-800 hover:bg-gray-100"}`}>
      {children}
    </button>
  );
}
