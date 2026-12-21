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
    <Section id="recommendations" eyebrow="Quem trabalhou junto" title="Recomendações" tinted
      action={canRecommend && <Button onClick={dialog.show}>Recomendar</Button>}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} emptyText="Ainda sem recomendações." />
      <OwnedList
        items={data}
        className="grid gap-6 md:grid-cols-2"
        canDelete={canDelete}
        onDelete={(id) => remove.mutate(id)}
        render={(r) => (
          <blockquote className="h-full rounded-xl bg-white p-6 shadow-sm">
            <p className={`text-lg text-gray-700 ${canDelete(r) ? "pr-16" : ""}`}>“{r.description}”</p>
            <footer className="mt-4 text-sm text-gray-500">
              {r.author ? <Link to={`/profile/${r.author.username}`} className="font-semibold text-brand-700">{r.author.name}</Link> : "Usuário removido"}
              {" · "}{r.relationship}
            </footer>
          </blockquote>
        )}
      />
      <ResourceFormDialog open={dialog.open} title="Escrever recomendação" {...recommendationForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
