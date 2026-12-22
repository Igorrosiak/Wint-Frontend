import type { ReactNode } from "react";
import { FaPlus } from "react-icons/fa";
import { sheet } from "./Page";

type SectionProps = {
  id: string;
  title: string;
  action?: ReactNode;
  /** `sheet` in the main column, `aside` beside it. */
  variant?: "sheet" | "aside";
  children: ReactNode;
};

export function Section({ id, title, action, variant = "sheet", children }: SectionProps) {
  const aside = variant === "aside";
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-6 ${aside ? "px-1 sm:px-6" : sheet}`}>
      <div className={`flex items-center justify-between gap-3 ${aside ? "mb-4" : "mb-5"}`}>
        <h2 id={`${id}-title`} className={`font-extrabold tracking-tight ${aside ? "text-xl" : "text-[1.375rem]"}`}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** The quiet "+" in a section's corner. The label says what it adds. */
export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label}
      className="-mr-2 grid size-11 place-items-center rounded-full text-brand-500 hover:bg-brand-50">
      <FaPlus aria-hidden="true" />
    </button>
  );
}
