import type { ReactNode } from "react";
import { usePageTitle } from "../../shared/lib/pageTitle";
import wintLogo from "../../assets/wint-logo.webp";

type AuthLayoutProps = { title: string; subtitle: string; children?: ReactNode };

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  usePageTitle(title);
  return (
    <main className="flex min-h-screen flex-col-reverse items-center justify-center gap-8 bg-ink-900 px-6 py-10 text-white lg:flex-row lg:justify-around">
      <div className="w-full max-w-md">
        <h1 className="mb-3 text-center text-4xl lg:text-6xl">{title}</h1>
        <p className="mb-8 text-center text-lg text-gray-400">{subtitle}</p>
        {children}
      </div>
      <img src={wintLogo} alt="Wint" className="w-56 lg:w-96" />
    </main>
  );
}
