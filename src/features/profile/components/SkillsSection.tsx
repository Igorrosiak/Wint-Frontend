import { FaCode, FaDocker, FaJava, FaNodeJs, FaPython, FaReact } from "react-icons/fa";
import { SiKotlin, SiPostgresql, SiSpring, SiTypescript } from "react-icons/si";
import { Button } from "../../../shared/ui/Button";
import { Section } from "../../../shared/ui/Section";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { skills } from "../api";
import { skillForm } from "../forms";
import { OwnedList } from "./OwnedList";
import { ResourceFormDialog } from "./ResourceFormDialog";
import type { SectionProps } from "./SectionProps";
import { useDialog } from "./useDialog";

const icons = {
  java: FaJava, react: FaReact, node: FaNodeJs, python: FaPython, docker: FaDocker,
  kotlin: SiKotlin, postgresql: SiPostgresql, spring: SiSpring, typescript: SiTypescript,
} as const;

function SkillIcon({ name }: { name: string }) {
  const Icon = icons[name.toLowerCase() as keyof typeof icons] ?? FaCode;
  return <Icon size={36} className="text-brand-600" aria-hidden />;
}

export function SkillsSection({ userId, isOwner }: SectionProps) {
  const { data = [], isPending, error } = skills.useList(userId);
  const create = skills.useCreate(userId);
  const remove = skills.useRemove(userId);
  const dialog = useDialog();

  return (
    <Section id="skills" eyebrow="Tecnologias" title="Habilidades" action={isOwner && <Button onClick={dialog.show}>Adicionar</Button>}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} />
      <OwnedList
        items={data}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        canDelete={() => isOwner}
        onDelete={(id) => remove.mutate(id)}
        render={(skill) => (
          <article className="h-full rounded-xl border border-gray-200 p-5 shadow-xs">
            <SkillIcon name={skill.icon} />
            <h3 className="mt-3 text-xl font-semibold">{skill.name}</h3>
            <p className="mt-1 text-gray-600">{skill.description}</p>
          </article>
        )}
      />
      <ResourceFormDialog open={dialog.open} title="Nova habilidade" {...skillForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
