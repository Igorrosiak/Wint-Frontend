import { Link } from "react-router";
import { formatDate } from "../../../shared/lib/format";
import { AddButton, Section } from "../../../shared/ui/Section";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { blogs } from "../api";
import { blogForm } from "../forms";
import { OwnedList } from "./OwnedList";
import { ResourceFormDialog } from "./ResourceFormDialog";
import type { SectionProps } from "./SectionProps";
import { useDialog } from "./useDialog";

export function BlogsSection({ userId, isOwner }: SectionProps) {
  const { data = [], isPending, error } = blogs.useList(userId);
  const create = blogs.useCreate(userId);
  const remove = blogs.useRemove(userId);
  const dialog = useDialog();

  return (
    <Section id="blog" variant="aside" title="Artigos" action={isOwner && <AddButton label="Escrever artigo" onClick={dialog.show} />}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} emptyText="Nenhum artigo publicado." />
      <OwnedList
        items={data}
        className="flex flex-col gap-5"
        canDelete={() => isOwner}
        onDelete={(id) => remove.mutate(id)}
        render={(post) => (
          <article className="leading-snug">
            <h3 className="font-bold">
              <Link to={`/blog/${post.id}`} className="text-brand-900 hover:underline">{post.title}</Link>
            </h3>
            <p className="mt-1 text-gray-600">{post.description}</p>
            <p className="mt-1 text-sm text-gray-600">{formatDate(post.publishedAt)}</p>
          </article>
        )}
      />
      <ResourceFormDialog open={dialog.open} title="Novo artigo" {...blogForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
