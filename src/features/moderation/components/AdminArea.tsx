import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { usePageTitle } from "../../../shared/lib/pageTitle";
import { Band, Columns, Overlap, PageTitle, Sheet } from "../../../shared/ui/Page";
import { tabLinkClass } from "../../../shared/ui/styles";
import { useSession } from "../../auth";

const tabs = [["/admin/reports", "Denúncias"], ["/admin/suspensions", "Contas suspensas"]] as const;

const verdicts = [
  ["Manter", "A denúncia é arquivada e o conteúdo volta a aparecer, se estava oculto."],
  ["Remover", "O post ou comentário some de vez. A conta continua ativa."],
  ["Suspender conta", "A pessoa não entra, e o que publicou some enquanto durar a suspensão."],
] as const;

/** Frame of the moderators' pages. The API enforces the role; this only avoids a pointless 403. */
export function AdminArea({ intro, children }: { intro: string; children: ReactNode }) {
  usePageTitle("Moderação");
  const session = useSession();
  const isAdmin = session.status === "authenticated" && session.user.role === "ADMIN";
  return (
    <main>
      <Band>
        <PageTitle subtitle={isAdmin ? intro : undefined} action={isAdmin && (
          <nav aria-label="Moderação" className="flex gap-7">
            {tabs.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => tabLinkClass(isActive, true)}>{label}</NavLink>
            ))}
          </nav>
        )}>Moderação</PageTitle>
      </Band>
      <Overlap>
        {isAdmin ? (
          <Columns hideAsideWhenNarrow asideBelowBand asideLabel="Como decidir" aside={
            <section aria-labelledby="verdicts" className="px-1 sm:px-6">
              <h2 id="verdicts" className="mb-4 text-xl font-extrabold tracking-tight">Como decidir</h2>
              <dl className="flex flex-col gap-4">
                {verdicts.map(([name, text]) => (
                  <div key={name}><dt className="font-bold">{name}</dt><dd className="mt-0.5 text-gray-600">{text}</dd></div>
                ))}
              </dl>
            </section>
          }>
            {children}
          </Columns>
        ) : <Sheet><p role="alert" className="text-red-700">Esta área é só para moderadores.</p></Sheet>}
      </Overlap>
    </main>
  );
}
