import { Link } from "react-router";
import type { Comment } from "../../../shared/api/types";
import { formatRelative } from "../../../shared/lib/format";
import { Avatar } from "../../../shared/ui/Avatar";
import { RichText } from "../../../shared/ui/RichText";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { UnderReviewNotice } from "../../../shared/ui/UnderReviewNotice";
import { ReportButton } from "../../moderation";
import { useAddComment, useComments, useDeleteComment } from "../api";
import { PostEditor } from "./PostEditor";

type Props = { postId: string; postAuthorId: string; viewerId: string | null };

export function CommentsPanel({ postId, postAuthorId, viewerId }: Props) {
  const comments = useComments(postId, true);
  const add = useAddComment(postId);
  const items = comments.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <section aria-label="Comentários" className="mt-3 border-t border-gray-100 pt-3">
      {viewerId && (
        <PostEditor label="Escreva um comentário" placeholder="Escreva um comentário..." submitLabel="Comentar"
          pending={add.isPending} error={add.error} onSubmit={(content) => add.mutateAsync(content)} />
      )}
      <StatusMessage loading={comments.isPending} error={comments.error}
        empty={comments.isSuccess && items.length === 0} emptyText="Seja a primeira pessoa a comentar." />
      <ul className="mt-2 flex flex-col gap-3">
        {items.map((comment) => (
          <CommentItem key={comment.id} comment={comment} postId={postId}
            canDelete={viewerId !== null && (viewerId === comment.author.id || viewerId === postAuthorId)}
            canReport={viewerId !== null && viewerId !== comment.author.id} />
        ))}
      </ul>
      {comments.hasNextPage && (
        <button type="button" onClick={() => void comments.fetchNextPage()} disabled={comments.isFetchingNextPage}
          className="mt-2 text-sm font-medium text-brand-700 hover:underline">
          {comments.isFetchingNextPage ? "Carregando..." : "Ver comentários anteriores"}
        </button>
      )}
    </section>
  );
}

type CommentItemProps = { comment: Comment; postId: string; canDelete: boolean; canReport: boolean };

function CommentItem({ comment, postId, canDelete, canReport }: CommentItemProps) {
  const remove = useDeleteComment(postId);
  return (
    <li className="flex gap-2">
      <Avatar name={comment.author.name} url={comment.author.avatarUrl} size="sm" />
      <div className="flex-1 rounded-lg bg-gray-50 px-3 py-2">
        <div className="flex items-baseline gap-2 text-sm">
          <Link to={`/profile/${comment.author.username}`} className="font-semibold hover:underline">{comment.author.name}</Link>
          <time dateTime={comment.createdAt} className="text-gray-400">{formatRelative(comment.createdAt)}</time>
          {canDelete && (
            <button type="button" onClick={() => remove.mutate(comment.id)} disabled={remove.isPending}
              className="ml-auto text-xs text-gray-400 hover:text-red-600">
              Excluir
            </button>
          )}
          {canReport && <ReportButton target={{ kind: "comment", id: comment.id }} className="ml-auto text-xs" />}
        </div>
        <RichText text={comment.content} className="text-sm text-gray-800" />
        {comment.underReview && <UnderReviewNotice className="mt-2" />}
      </div>
    </li>
  );
}
