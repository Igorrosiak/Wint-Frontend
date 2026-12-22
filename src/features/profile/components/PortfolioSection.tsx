import { AddButton, Section } from "../../../shared/ui/Section";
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
    <Section id="portfolio" title="Projetos" action={isOwner && <AddButton label="Adicionar" onClick={dialog.show} />}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} />
      <OwnedList
        items={data}
        className="flex flex-col"
        itemClassName="border-t border-gray-200 py-4 first:border-t-0 first:pt-0 last:pb-0"
        canDelete={() => isOwner}
        onDelete={(id) => remove.mutate(id)}
        render={(item) => (
          <figure className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <img src={item.image} alt={item.name} loading="lazy"
              className="aspect-[16/9] w-full shrink-0 rounded-xl bg-gray-50 object-cover sm:w-44" />
            <figcaption className="min-w-0 flex-1">
              <h3 className="text-lg font-bold">{item.name}</h3>
              <p className="text-gray-600">{item.tag}</p>
            </figcaption>
          </figure>
        )}
      />
      <ResourceFormDialog open={dialog.open} title="Novo projeto" {...portfolioForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
