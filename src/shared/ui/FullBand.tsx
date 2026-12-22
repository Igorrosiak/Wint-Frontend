import type { ReactNode } from "react";
import wintLogo from "../../assets/wint-logo.webp";
import { Container } from "./Page";

type FullBandProps = { eyebrow?: string; title: string; text: string; actions: ReactNode; role?: "alert" };

/** A page that is only a message: the dark band fills the screen. Used by "not found" and errors. */
export function FullBand({ eyebrow, title, text, actions, role }: FullBandProps) {
  return (
    <main role={role} className="relative -mt-(--header-h) flex min-h-dvh overflow-hidden bg-brand-900 pt-(--header-h) text-white">
      <img src={wintLogo} alt="" aria-hidden="true" draggable={false}
        className="pointer-events-none absolute -right-30 -bottom-30 w-[760px] max-w-none opacity-25 select-none [clip-path:inset(0_0_34%_0)] md:opacity-50" />
      <Container className="relative flex flex-col justify-center py-20">
        {eyebrow && <p className="font-bold text-lilac">{eyebrow}</p>}
        <h1 className="mt-3 mb-4 max-w-2xl text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-extrabold tracking-tight">{title}</h1>
        <p className="mb-8 max-w-xl text-lg text-soft sm:text-xl">{text}</p>
        <div className="flex flex-wrap gap-3">{actions}</div>
      </Container>
    </main>
  );
}
