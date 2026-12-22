import type { ReactNode } from "react";
import { Link } from "react-router";
import wintLogo from "../../assets/wint-logo.webp";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Logo } from "../../shared/ui/Logo";

type AuthLayoutProps = { title: string; subtitle: string; children?: ReactNode };

const points = [
  "Portfólio, experiências e artigos num perfil só, com currículo em PDF.",
  "Um feed de quem faz tecnologia, com hashtags e menções.",
  "Mensagens e notificações em tempo real.",
];

/** Sign-in, sign-up and the account links: the brand on the left, the form on the right. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  usePageTitle(title);
  return (
    <div className="flex min-h-dvh flex-wrap bg-white">
      <div className="relative flex flex-[1_1_480px] flex-col justify-between gap-10 overflow-hidden bg-brand-900 px-6 py-8 text-white sm:px-[6vw] sm:py-12 max-md:flex-none max-md:basis-full">
        <img src={wintLogo} alt="" aria-hidden="true" draggable={false}
          className="pointer-events-none absolute -right-36 -bottom-64 w-[640px] max-w-none opacity-30 select-none md:opacity-50" />
        <Link to="/feed" aria-label="Início" className="relative self-start">
          <Logo light className="h-10 sm:h-12" />
        </Link>
        <div className="relative max-w-md max-md:hidden">
          <p className="text-[clamp(1.75rem,3vw,2.375rem)] leading-tight font-extrabold tracking-tight">
            Portfólios de quem faz tecnologia.
          </p>
          <ul className="mt-6 flex flex-col gap-3 text-lg text-soft">
            {points.map((point) => <li key={point} className="border-l-2 border-lilac pl-4">{point}</li>)}
          </ul>
        </div>
        <span className="max-md:hidden" />
      </div>
      <main className="grid flex-[1_1_440px] place-items-center px-6 py-10 sm:py-12">
        <div className="w-full max-w-[400px]">
          <h1 className="text-[2rem] leading-tight font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 mb-7 text-gray-600">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
