import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { usePageTitle } from "../../../shared/lib/pageTitle";
import { useSession } from "../../auth";

const tabs = [["/admin/reports", "Denúncias"], ["/admin/suspensions", "Contas suspensas"]] as const;

/** Frame of the moderators' pages. The API enforces the role; this only avoids a pointless 403. */
export function AdminArea({ intro, children }: { intro: string; children: ReactNode }) {
  usePageTitle("Moderação");
  const session = useSession();
  const isAdmin = session.status === "authenticated" && session.user.role === "ADMIN";
  return (
    <main className="mx-auto w-[94%] max-w-3xl py-8">
      <h1 className="text-2xl font-bold">Moderação</h1>
      {isAdmin ? (
        <>
          <nav aria-label="Moderação" className="mt-3 flex gap-5 border-b border-gray-200">
            {tabs.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) =>
                `-mb-px border-b-2 py-2 font-medium ${isActive ? "border-brand-700 text-brand-700" : "border-transparent text-gray-600"}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <p className="mt-4 mb-6 text-gray-600">{intro}</p>
          {children}
        </>
      ) : <p role="alert" className="mt-4 text-red-600">Esta área é só para moderadores.</p>}
    </main>
  );
}
