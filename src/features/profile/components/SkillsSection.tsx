import { AddButton, Section } from "../../../shared/ui/Section";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { skills } from "../api";
import { skillForm } from "../forms";
import { OwnedList } from "./OwnedList";
import { ResourceFormDialog } from "./ResourceFormDialog";
import type { SectionProps } from "./SectionProps";
import { useDialog } from "./useDialog";

/** Beside the profile: what the person works with, in their own words. */
export function SkillsSection({ userId, isOwner }: SectionProps) {
  const { data = [], isPending, error } = skills.useList(userId);
  const create = skills.useCreate(userId);
  const remove = skills.useRemove(userId);
  const dialog = useDialog();

  return (
    <Section id="skills" variant="aside" title="Habilidades" action={isOwner && <AddButton label="Adicionar" onClick={dialog.show} />}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} />
      <OwnedList
        items={data}
        className="flex flex-col gap-4"
        canDelete={() => isOwner}
        onDelete={(id) => remove.mutate(id)}
        render={(skill) => (
          <article className="leading-snug">
            <h3 className="font-bold">{skill.name}</h3>
            <p className="mt-0.5 text-gray-600">{skill.description}</p>
          </article>
        )}
      />
      <ResourceFormDialog open={dialog.open} title="Nova habilidade" {...skillForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
