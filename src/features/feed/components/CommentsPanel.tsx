import { Link } from "react-router";
import type { Comment } from "../../../shared/api/types";
import { Avatar } from "../../../shared/ui/Avatar";
import { RichText } from "../../../shared/ui/RichText";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { UnderReviewNotice } from "../../../shared/ui/UnderReviewNotice";
import { ReportButton } from "../../moderation";
import { useAddComment, useComments, useDeleteComment } from "../api";
import { PostEditor } from "./PostEditor";
import { itemsOf } from "../../../shared/api/paging";
import { RelativeTime } from "../../../shared/ui/RelativeTime";
import { LoadMoreButton } from "../../../shared/ui/LoadMoreButton";

/** Comment.MAX_LENGTH in the API; posts allow more. */
const MAX_COMMENT_LENGTH = 1000;

type Props = { postId: string; postAuthorId: string; viewerId: string | null };

export function CommentsPanel({ postId, postAuthorId, viewerId }: Props) {
  const comments = useComments(postId, true);
  const add = useAddComment(postId);
  const items = itemsOf(comments.data);

  return (
    <section aria-label="Comentários" className="mt-3 border-t border-gray-100 pt-3">
      {viewerId && (
        <PostEditor label="Escreva um comentário" placeholder="Escreva um comentário..." submitLabel="Comentar"
          maxLength={MAX_COMMENT_LENGTH} pending={add.isPending} error={add.error} onSubmit={(content) => add.mutateAsync(content)} />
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
      <LoadMoreButton query={comments} label="Ver comentários anteriores" />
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
          <RelativeTime value={comment.createdAt} className="text-gray-500" />
          {canDelete && (
            <button type="button" onClick={() => window.confirm("Excluir este comentário?") && remove.mutate(comment.id)} disabled={remove.isPending}
              className="ml-auto text-xs text-gray-500 hover:text-red-600">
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
