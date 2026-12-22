import type { Work } from "../../../shared/api/types";
import { formatPeriod } from "../../../shared/lib/format";
import { AddButton, Section } from "../../../shared/ui/Section";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { works } from "../api";
import { workForm } from "../forms";
import { ResourceFormDialog } from "./ResourceFormDialog";
import type { SectionProps } from "./SectionProps";
import { useDialog } from "./useDialog";

/** Every experience, newest first as the API sends them, read like a résumé. */
export function WorksSection({ userId, isOwner }: SectionProps) {
  const { data = [], isPending, error } = works.useList(userId);
  const create = works.useCreate(userId);
  const remove = works.useRemove(userId);
  const dialog = useDialog();
  const deleteWork = (id: string) => window.confirm("Excluir esta experiência?") && remove.mutate(id);

  return (
    <Section id="works" title="Experiências" action={isOwner && <AddButton label="Adicionar" onClick={dialog.show} />}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} />
      <ul className="flex flex-col">
        {data.map((work) => (
          <li key={work.id} className="group border-t border-gray-200 py-5 first:border-t-0 first:pt-0 last:pb-0">
            <WorkDetails work={work} onDelete={isOwner ? () => deleteWork(work.id) : undefined} />
          </li>
        ))}
      </ul>
      <ResourceFormDialog open={dialog.open} title="Nova experiência" {...workForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}

function WorkDetails({ work, onDelete }: { work: Work; onDelete?: (() => void) | undefined }) {
  return (
    <article>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-lg font-bold">{work.role}</h3>
        <p className="text-sm text-gray-600">{formatPeriod(work.startDate, work.endDate)}</p>
      </div>
      <p className="text-gray-600">{work.localization}</p>
      {work.occupations.length > 0 && (
        <ul className="mt-3 space-y-1">
          {work.occupations.map((occupation) => <li key={occupation}>{occupation}</li>)}
        </ul>
      )}
      {work.tags.length > 0 && <p className="mt-3 text-sm text-gray-600">{work.tags.join(", ")}</p>}
      {onDelete && (
        <button type="button" onClick={onDelete}
          className="mt-2 -ml-2 min-h-8 rounded-full px-2 text-xs font-semibold text-gray-600 hover:bg-red-50 hover:text-red-700 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100 pointer-fine:group-focus-within:opacity-100">
          Excluir experiência
        </button>
      )}
    </article>
  );
}
