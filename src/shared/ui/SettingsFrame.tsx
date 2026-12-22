import type { ReactNode } from "react";
import { FaLock, FaUser } from "react-icons/fa";
import { NavLink } from "react-router";
import { Band, Overlap, PageTitle } from "./Page";
import { tabLinkClass } from "./styles";

const pages = [
  { to: "/settings/account", label: "Conta", Icon: FaUser },
  { to: "/settings/blocked", label: "Pessoas bloqueadas", Icon: FaLock },
] as const;

/**
 * The account's settings pages, which live in different features. Wide screens get a side menu
 * beside the content; on phones the same links sit on the band, as tabs.
 */
export function SettingsFrame({ children }: { children: ReactNode }) {
  return (
    <main>
      <Band>
        <PageTitle>Configurações</PageTitle>
        <nav aria-label="Configurações" className="mt-4 flex gap-7 lg:hidden">
          {pages.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => tabLinkClass(isActive, true)}>{label}</NavLink>
          ))}
        </nav>
      </Band>
      <Overlap>
        <div className="flex gap-10">
          <nav aria-label="Configurações" className="hidden w-60 shrink-0 flex-col gap-1 pt-22 lg:flex">
            {pages.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-4 font-semibold ${isActive ? "bg-white text-brand-900" : "text-gray-600 hover:text-gray-900"}`}>
                <Icon aria-hidden="true" className="text-sm" /> {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex min-w-0 flex-1 flex-col gap-5">{children}</div>
        </div>
      </Overlap>
    </main>
  );
}
