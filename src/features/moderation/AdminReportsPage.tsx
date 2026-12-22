import { useState } from "react";
import { Link } from "react-router";
import type { Report } from "../../shared/api/types";
import { Button } from "../../shared/ui/Button";
import { Sheet } from "../../shared/ui/Page";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { reasonLabel, useDecide, useReportQueue } from "./api";
import { AdminArea } from "./components/AdminArea";
import { SuspendDialog } from "./components/SuspendDialog";
import { itemsOf } from "../../shared/api/paging";
import { RelativeTime } from "../../shared/ui/RelativeTime";
import { LoadMoreButton } from "../../shared/ui/LoadMoreButton";

const targetLabels = { POST: "Post", COMMENT: "Comentário", USER: "Perfil" } as const;

function ReportCard({ report }: { report: Report }) {
  return (
    <article aria-label={`Denúncia de ${targetLabels[report.targetType].toLowerCase()}`}
      className="flex flex-col gap-4 rounded-[20px] bg-white px-5 py-6 sm:px-8 sm:py-7">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
        <span className="rounded-lg bg-red-50 px-2.5 py-1 font-bold text-red-700">{reasonLabel(report.reason)}</span>
        <span>
          {targetLabels[report.targetType]}
          {report.targetOwner && <> de <Link to={`/profile/${report.targetOwner.username}`} className="font-semibold text-gray-900 hover:underline">
            @{report.targetOwner.username}</Link></>}
        </span>
        <span className="ml-auto">
          {report.openReportsOnTarget > 1 ? `${report.openReportsOnTarget} denúncias · ` : ""}
          <RelativeTime value={report.createdAt} />
        </span>
      </header>
      <blockquote className="rounded-2xl bg-gray-50 px-5 py-4 text-[1.0625rem] leading-relaxed whitespace-pre-line">{report.snapshot}</blockquote>
      {report.details && (
        <p className="text-sm"><strong className="font-bold">@{report.reporter?.username ?? "conta excluída"}:</strong>{" "}
          <span className="text-gray-600">“{report.details}”</span></p>
      )}
      {report.hidden && (
        <p className="text-sm font-semibold text-amber-800">Oculto automaticamente até a sua decisão.</p>
      )}
      <Verdicts report={report} />
    </article>
  );
}

function Verdicts({ report }: { report: Report }) {
  const decide = useDecide();
  const [suspending, setSuspending] = useState(false);
  const busy = decide.isPending;
  return (
    <>
      <footer className="flex flex-wrap items-center gap-2.5">
        {!report.details && <span className="mr-auto text-sm text-gray-600 max-sm:w-full">Denunciado por @{report.reporter?.username ?? "conta excluída"}</span>}
        <Button variant="secondary" disabled={busy}
          onClick={() => decide.mutate({ id: report.id, verdict: "DISMISS" })}>Manter</Button>
        {report.targetType !== "USER" && (
          <Button variant="danger" disabled={busy} onClick={() => decide.mutate({ id: report.id, verdict: "REMOVE" })}>
            Remover {targetLabels[report.targetType].toLowerCase()}
          </Button>
        )}
        {report.targetOwner && <Button disabled={busy} onClick={() => setSuspending(true)}>Suspender conta</Button>}
      </footer>
      {suspending && report.targetOwner && (
        <SuspendDialog report={report} username={report.targetOwner.username} onClose={() => setSuspending(false)} />
      )}
    </>
  );
}

function Queue() {
  const queue = useReportQueue();
  const reports = itemsOf(queue.data);
  return (
    <>
      {(queue.isPending || queue.isError || reports.length === 0) && (
        <Sheet><StatusMessage loading={queue.isPending} error={queue.error}
          empty={queue.isSuccess && reports.length === 0} emptyText="Nenhuma denúncia aberta. Tudo em ordem!" /></Sheet>
      )}
      <div className="flex flex-col gap-5">
        {reports.map((report) => <ReportCard key={report.id} report={report} />)}
      </div>
      <LoadMoreButton query={queue} />
    </>
  );
}

/** The moderators' queue. */
export function AdminReportsPage() {
  return (
    <AdminArea intro="Denúncias abertas, das mais recentes. Uma decisão vale para todas as denúncias do mesmo item.">
      <Queue />
    </AdminArea>
  );
}
