import { useState } from "react";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import type { Work } from "../../../shared/api/types";
import { formatPeriod } from "../../../shared/lib/format";
import { Button } from "../../../shared/ui/Button";
import { Section } from "../../../shared/ui/Section";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { works } from "../api";
import { workForm } from "../forms";
import { ResourceFormDialog } from "./ResourceFormDialog";
import type { SectionProps } from "./SectionProps";
import { useDialog } from "./useDialog";

function WorkDetails({ work, onDelete }: { work: Work; onDelete?: (() => void) | undefined }) {
  return (
    <article aria-live="polite">
      <h3 className="text-3xl font-semibold">{work.role}</h3>
      <p className="text-gray-500">{work.localization}</p>
      <p className="font-medium text-gray-600">{formatPeriod(work.startDate, work.endDate)}</p>
      <ul className="my-3 flex flex-wrap gap-2">
        {work.tags.map((tag) => (
          <li key={tag} className="rounded-lg border-2 border-gray-300 px-2 py-1 text-xs text-gray-700">{tag}</li>
        ))}
      </ul>
      <ul className="list-disc space-y-1 pl-5 text-lg text-gray-700">
        {work.occupations.map((occupation) => <li key={occupation}>{occupation}</li>)}
      </ul>
      {onDelete && <Button variant="danger" className="mt-4" onClick={onDelete}>Excluir experiência</Button>}
    </article>
  );
}

export function WorksSection({ userId, isOwner }: SectionProps) {
  const { data = [], isPending, error } = works.useList(userId);
  const create = works.useCreate(userId);
  const remove = works.useRemove(userId);
  const dialog = useDialog();
  const [selectedId, setSelectedId] = useState<string>();
  const selected = data.find((work) => work.id === selectedId) ?? data[0];

  const deleteSelected = selected && isOwner
    ? () => window.confirm("Excluir esta experiência?") && remove.mutate(selected.id)
    : undefined;

  return (
    <Section id="works" eyebrow="Carreira" title="Experiências" tinted
      action={isOwner && <Button onClick={dialog.show}>Adicionar</Button>}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} />
      <div className="grid gap-10 lg:grid-cols-2">
        <ul className="flex flex-col gap-4">
          {data.map((work) => (
            <li key={work.id}>
              <button type="button" onClick={() => setSelectedId(work.id)} aria-pressed={work.id === selected?.id}
                className={`flex h-16 w-full items-center justify-between rounded-sm bg-white px-5 text-left text-xl shadow-md ${work.id === selected?.id ? "text-brand-700" : ""}`}>
                {work.role}
                <MdOutlineKeyboardArrowRight size={30} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        {selected && <WorkDetails work={selected} onDelete={deleteSelected} />}
      </div>
      <ResourceFormDialog open={dialog.open} title="Nova experiência" {...workForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
