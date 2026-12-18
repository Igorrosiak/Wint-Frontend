import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  action?: ReactNode;
  tinted?: boolean;
  children: ReactNode;
};

export function Section({ id, eyebrow, title, action, tinted = false, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`py-14 ${tinted ? "bg-gray-50" : ""}`}>
      <div className="mx-auto w-[90%] max-w-6xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="tracking-[0.4em] text-gray-400 uppercase">— {eyebrow}</p>
            <h2 id={`${id}-title`} className="mt-3 text-4xl font-bold md:text-5xl">
              {title}
            </h2>
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}
