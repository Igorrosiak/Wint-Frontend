import { Link } from "react-router";
import type { Report } from "../../shared/api/types";
import { formatRelative } from "../../shared/lib/format";
import { Button } from "../../shared/ui/Button";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useSession } from "../auth";
import { reasonLabel, useDecide, useReportQueue } from "./api";

const targetLabels = { POST: "Post", COMMENT: "Comentário", USER: "Perfil" } as const;

function ReportCard({ report }: { report: Report }) {
  const decide = useDecide();
  const busy = decide.isPending;
  return (
    <article aria-label={`Denúncia de ${targetLabels[report.targetType].toLowerCase()}`}
      className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-gray-500">
        <span className="rounded bg-red-50 px-2 py-0.5 font-semibold text-red-700">{reasonLabel(report.reason)}</span>
        <span>{targetLabels[report.targetType]}</span>
        {report.targetOwner && (
          <span>de <Link to={`/profile/${report.targetOwner.username}`} className="font-medium text-gray-800 hover:underline">
            @{report.targetOwner.username}</Link></span>
        )}
        <span className="ml-auto">
          {report.openReportsOnTarget > 1 ? `${report.openReportsOnTarget} denúncias · ` : ""}
          <time dateTime={report.createdAt}>{formatRelative(report.createdAt)}</time>
        </span>
      </header>
      <blockquote className="mt-3 border-l-4 border-gray-200 pl-3 whitespace-pre-line text-gray-900">{report.snapshot}</blockquote>
      {report.details && <p className="mt-2 text-sm text-gray-600">“{report.details}”</p>}
      <footer className="mt-3 flex items-center gap-2 text-sm">
        <span className="text-gray-500">Denunciado por @{report.reporter?.username ?? "conta excluída"}</span>
        <Button variant="secondary" className="ml-auto" disabled={busy}
          onClick={() => decide.mutate({ id: report.id, verdict: "DISMISS" })}>Manter</Button>
        {report.targetType !== "USER" && (
          <Button variant="danger" disabled={busy} onClick={() => decide.mutate({ id: report.id, verdict: "REMOVE" })}>
            Remover {targetLabels[report.targetType].toLowerCase()}
          </Button>
        )}
      </footer>
    </article>
  );
}

function Queue() {
  const queue = useReportQueue();
  const reports = queue.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <>
      <StatusMessage loading={queue.isPending} error={queue.error}
        empty={queue.isSuccess && reports.length === 0} emptyText="Nenhuma denúncia aberta. Tudo em ordem!" />
      <div className="flex flex-col gap-4">
        {reports.map((report) => <ReportCard key={report.id} report={report} />)}
      </div>
      {queue.hasNextPage && (
        <button type="button" onClick={() => void queue.fetchNextPage()} className="mt-4 text-brand-700 hover:underline">
          Carregar mais
        </button>
      )}
    </>
  );
}

/** The moderators' queue. The API enforces the role; the page only avoids a pointless 403. */
export function AdminReportsPage() {
  const session = useSession();
  const isAdmin = session.status === "authenticated" && session.user.role === "ADMIN";
  return (
    <main className="mx-auto w-[94%] max-w-3xl py-8">
      <h1 className="text-2xl font-bold">Moderação</h1>
      <p className="mt-1 mb-6 text-gray-600">Denúncias abertas, das mais recentes. Uma decisão vale para todas as denúncias do mesmo item.</p>
      {isAdmin ? <Queue /> : <p role="alert" className="text-red-600">Esta área é só para moderadores.</p>}
    </main>
  );
}
