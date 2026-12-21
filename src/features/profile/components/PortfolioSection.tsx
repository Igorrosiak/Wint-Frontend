import { Button } from "../../../shared/ui/Button";
import { Section } from "../../../shared/ui/Section";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { portfolio } from "../api";
import { portfolioForm } from "../forms";
import { OwnedList } from "./OwnedList";
import { ResourceFormDialog } from "./ResourceFormDialog";
import type { SectionProps } from "./SectionProps";
import { useDialog } from "./useDialog";

export function PortfolioSection({ userId, isOwner }: SectionProps) {
  const { data = [], isPending, error } = portfolio.useList(userId);
  const create = portfolio.useCreate(userId);
  const remove = portfolio.useRemove(userId);
  const dialog = useDialog();

  return (
    <Section id="portfolio" eyebrow="Portfólio" title="Projetos" tinted
      action={isOwner && <Button onClick={dialog.show}>Adicionar</Button>}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} />
      <OwnedList
        items={data}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        canDelete={() => isOwner}
        onDelete={(id) => remove.mutate(id)}
        render={(item) => (
          <figure className="overflow-hidden rounded-xl bg-white shadow-sm">
            <img src={item.image} alt={item.name} loading="lazy" className="h-48 w-full object-cover" />
            <figcaption className="p-4">
              <p className="text-sm text-gray-500 uppercase">{item.tag}</p>
              <h3 className="text-lg font-semibold">{item.name}</h3>
            </figcaption>
          </figure>
        )}
      />
      <ResourceFormDialog open={dialog.open} title="Novo projeto" {...portfolioForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
