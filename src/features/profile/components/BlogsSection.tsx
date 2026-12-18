import { Link } from "react-router";
import { formatDate } from "../../../shared/lib/format";
import { Button } from "../../../shared/ui/Button";
import { Section } from "../../../shared/ui/Section";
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
    <Section id="blog" eyebrow="Blog" title="Artigos" action={isOwner && <Button onClick={dialog.show}>Escrever</Button>}>
      <StatusMessage loading={isPending} error={error} empty={data.length === 0} emptyText="Nenhum artigo publicado." />
      <OwnedList
        items={data}
        className="grid gap-6 md:grid-cols-2"
        canDelete={() => isOwner}
        onDelete={(id) => remove.mutate(id)}
        render={(post) => (
          <article className="h-full rounded-xl border border-gray-200 p-5">
            {post.image && <img src={post.image} alt="" loading="lazy" className="mb-4 h-48 w-full rounded-lg object-cover" />}
            <p className="text-sm text-gray-500">{formatDate(post.publishedAt)}</p>
            <h3 className="mt-1 text-2xl font-semibold">
              <Link to={`/blog/${post.id}`} className="hover:text-brand-700">{post.title}</Link>
            </h3>
            <p className="mt-2 text-gray-600">{post.description}</p>
          </article>
        )}
      />
      <ResourceFormDialog open={dialog.open} title="Novo artigo" {...blogForm} onClose={dialog.hide} onSubmit={create.mutateAsync} />
    </Section>
  );
}
