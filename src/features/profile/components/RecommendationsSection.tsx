import { Link } from "react-router";
import { Button } from "../../../shared/ui/Button";
import { Section } from "../../../shared/ui/Section";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { recommendationsFor } from "../api";
import { recommendationForm } from "../forms";
import { OwnedList } from "./OwnedList";
import { ResourceFormDialog } from "./ResourceFormDialog";
import type { SectionProps } from "./SectionProps";
import { useDialog } from "./useDialog";

export function RecommendationsSection({ userId, isOwner, viewerId }: SectionProps) {
  const recommendations = recommendationsFor(userId);
  const { data = [], isPending, error } = recommendations.useList(userId);
  const create = recommendations.useCreate(userId);
  const remove = recommendations.useRemove(userId);
  const dialog = useDialog();
  const alreadyRecommended = data.some((r) => r.author?.id === viewerId);
  const canDelete = (r: (typeof data)[number]) => isOwner || r.author?.id === viewerId;
  const canRecommend = viewerId !== null && !isOwner && !alreadyRecommended;

  return (
    <Section id="recommendations" title="Recomendações"
      action={canRecommend && <Button variant="secondary" className="min-h-10 text-sm" onClick={dialog.show}>Recomendar</Button>}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} emptyText="Ainda sem recomendações." />
      <OwnedList
        items={data}
        className="grid gap-x-10 gap-y-7 md:grid-cols-2"
        canDelete={canDelete}
        onDelete={(id) => remove.mutate(id)}
        render={(r) => (
          <blockquote>
            <p className="text-[1.0625rem] leading-relaxed">“{r.description}”</p>
            <footer className="mt-3 text-sm text-gray-600">
              {r.author ? <Link to={`/profile/${r.author.username}`} className="font-bold text-gray-900 hover:underline">{r.author.name}</Link> : "Usuário removido"}
              {" · "}{r.relationship}
            </footer>
          </blockquote>
        )}
      />
      <ResourceFormDialog open={dialog.open} title="Escrever recomendação" {...recommendationForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
