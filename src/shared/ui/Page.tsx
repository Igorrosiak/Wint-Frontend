import type { ReactNode } from "react";
import wintLogo from "../../assets/wint-logo.webp";

/**
 * The building blocks every page shares, so widths and spacing are decided once:
 *
 * - `Container`: the one content width (1152 px plus the side padding), the same as the header's.
 * - `Band`: the dark strip at the top. It slides under the header, which is transparent, so the two
 *   read as one surface, with the Wint mark cropped behind them.
 * - `Overlap`: the page body, pulled up so its first sheet rests on the band's edge.
 * - `Columns`: the main column and, on wide screens, an aside beside it; below it otherwise.
 * - `Sheet`: the white surface for content.
 */

export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 ${className}`}>{children}</div>;
}

/** The band starts behind the header, whose height is --header-h. */
/** `bottom` is the room left under the content for the sheets that overlap the band. */
export function Band({ children, bottom = "pb-26" }: { children?: ReactNode; bottom?: string }) {
  return (
    <div className="relative -mt-(--header-h) overflow-hidden bg-brand-900 pt-(--header-h) text-white">
      <img src={wintLogo} alt="" aria-hidden="true" draggable={false}
        className="pointer-events-none absolute -top-24 -right-10 w-[560px] max-w-none opacity-20 select-none [clip-path:inset(0_0_34%_0)] md:opacity-40 lg:opacity-60" />
      <Container className={`relative pt-6 ${bottom}`}>{children}</Container>
    </div>
  );
}

export function Overlap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <Container className={`relative -mt-16 pb-16 ${className}`}>{children}</Container>;
}

type TitleProps = { children: ReactNode; subtitle?: ReactNode; action?: ReactNode };

export function PageTitle({ children, subtitle, action }: TitleProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-[clamp(1.875rem,4vw,2.5rem)] leading-tight font-extrabold tracking-tight break-words">{children}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-lg text-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

type ColumnsProps = {
  children: ReactNode;
  aside?: ReactNode;
  asideLabel?: string;
  hideAsideWhenNarrow?: boolean;
  /** When the aside does not start with a sheet, its text must start below the band. 948 px is where
      the two columns fit side by side: 560 + 40 + 300, plus the side padding. */
  asideBelowBand?: boolean;
};

/** Wraps the aside under the main column when both do not fit side by side, without a breakpoint. */
export function Columns({ children, aside, asideLabel, hideAsideWhenNarrow = false, asideBelowBand = false }: ColumnsProps) {
  return (
    <div className="flex flex-wrap gap-x-10 gap-y-8">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">{children}</div>
      {aside && (
        <aside aria-label={asideLabel}
          className={`min-w-0 flex-[1_1_300px] flex-col gap-9 ${hideAsideWhenNarrow ? "hidden lg:flex" : "flex"} ${asideBelowBand ? "min-[948px]:pt-22" : ""}`}>
          {aside}
        </aside>
      )}
    </div>
  );
}

export const sheet = "rounded-[20px] bg-white px-5 py-6 sm:px-8 sm:py-7";

export function Sheet({ className = "", children, label }: { className?: string; children: ReactNode; label?: string }) {
  return <section aria-label={label} className={`${sheet} ${className}`}>{children}</section>;
}

/** A section of the aside: no surface of its own, aligned with the sheets' text. */
export function AsideSection({ title, id, action, children }: { title: string; id: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="px-1 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={id} className="text-xl font-extrabold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
