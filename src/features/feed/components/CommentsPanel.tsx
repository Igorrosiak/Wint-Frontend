import { useState } from "react";
import { Link } from "react-router";
import { Menu, MenuItem } from "../../../shared/ui/Menu";
import type { Comment } from "../../../shared/api/types";
import { Avatar } from "../../../shared/ui/Avatar";
import { RichText } from "../../../shared/ui/RichText";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { UnderReviewNotice } from "../../../shared/ui/UnderReviewNotice";
import { ReportTargetDialog } from "../../moderation";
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
    <section aria-label="Comentários" className="mt-3 border-t border-gray-200 pt-5">
      <h2 className="mb-4 text-lg font-extrabold">Comentários</h2>
      {viewerId && (
        <PostEditor label="Escreva um comentário" placeholder="Escreva um comentário..." submitLabel="Comentar"
          maxLength={MAX_COMMENT_LENGTH} pending={add.isPending} error={add.error} onSubmit={(content) => add.mutateAsync(content)} />
      )}
      <StatusMessage loading={comments.isPending} error={comments.error}
        empty={comments.isSuccess && items.length === 0} emptyText="Seja a primeira pessoa a comentar." />
      <ul className="mt-4 flex flex-col">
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
  const [reporting, setReporting] = useState(false);
  return (
    <li className="flex gap-3 border-t border-gray-200 py-4">
      <Avatar name={comment.author.name} url={comment.author.avatarUrl} size="sm" className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <Link to={`/profile/${comment.author.username}`} className="font-bold hover:underline">{comment.author.name}</Link>{" "}
          <RelativeTime value={comment.createdAt} className="text-gray-600" />
        </p>
        <RichText text={comment.content} className="mt-0.5 text-gray-900" />
        {comment.underReview && <UnderReviewNotice className="mt-2" />}
      </div>
      {(canDelete || canReport) && (
        <Menu label="Mais opções do comentário" className="-mt-2 -mr-2">
          {(close) => canDelete ? (
            <MenuItem danger onClick={() => { close(); if (window.confirm("Excluir este comentário?")) remove.mutate(comment.id); }}>Excluir</MenuItem>
          ) : (
            <MenuItem label="Denunciar comentário" onClick={() => { close(); setReporting(true); }}>Denunciar</MenuItem>
          )}
        </Menu>
      )}
      {reporting && <ReportTargetDialog target={{ kind: "comment", id: comment.id }} onClose={() => setReporting(false)} />}
    </li>
  );
}
