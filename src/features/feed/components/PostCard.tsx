import { useState } from "react";
import { FaRegComment, FaLink } from "react-icons/fa";
import { Link } from "react-router";
import type { Post } from "../../../shared/api/types";
import { formatCount, formatRelative } from "../../../shared/lib/format";
import { Avatar } from "../../../shared/ui/Avatar";
import { RichText } from "../../../shared/ui/RichText";
import { UnderReviewNotice } from "../../../shared/ui/UnderReviewNotice";
import { toastStore } from "../../../shared/ui/toast";
import { ReportButton } from "../../moderation";
import { useEditPost } from "../api";
import { CommentsPanel } from "./CommentsPanel";
import { DeletePostDialog } from "./DeletePostDialog";
import { LikeButton } from "./LikeButton";
import { PostEditor } from "./PostEditor";
import { RelativeTime } from "../../../shared/ui/RelativeTime";

type PostCardProps = { post: Post; viewerId: string | null; commentsOpen?: boolean; onDeleted?: () => void };

export function PostCard({ post, viewerId, commentsOpen = false, onDeleted }: PostCardProps) {
  const [showComments, setShowComments] = useState(commentsOpen);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const edit = useEditPost(post.id);
  const isAuthor = viewerId === post.author.id;

  return (
    <article aria-labelledby={`post-${post.id}-author`} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <PostHeader post={post} isAuthor={isAuthor} canReport={viewerId !== null && !isAuthor}
        onEdit={() => setEditing(true)} onDelete={() => setDeleting(true)} />
      {post.underReview && <UnderReviewNotice className="mt-3" />}
      {editing ? (
        <div className="mt-3">
          <PostEditor initial={post.content} label="Editar post" submitLabel="Salvar" pending={edit.isPending}
            error={edit.error} onCancel={() => setEditing(false)}
            onSubmit={async (content) => { await edit.mutateAsync(content); setEditing(false); }} />
        </div>
      ) : (
        <RichText text={post.content} className="mt-3 text-gray-900" />
      )}
      <footer className="mt-3 flex items-center gap-1 text-sm">
        <LikeButton post={post} canLike={viewerId !== null} />
        <button type="button" aria-expanded={showComments} onClick={() => setShowComments((open) => !open)}
          className="flex items-center gap-2 rounded-full px-3 py-1.5 text-gray-600 hover:bg-gray-100">
          <FaRegComment aria-hidden="true" />
          <span className="tabular-nums">{formatCount(post.commentCount)}</span>
          <span className="sr-only">comentários</span>
        </button>
        <CopyLinkButton postId={post.id} />
      </footer>
      {showComments && <CommentsPanel postId={post.id} postAuthorId={post.author.id} viewerId={viewerId} />}
      {isAuthor && (
        <DeletePostDialog postId={post.id} open={deleting} onClose={() => setDeleting(false)} onDeleted={onDeleted} />
      )}
    </article>
  );
}

type HeaderProps = { post: Post; isAuthor: boolean; canReport: boolean; onEdit: () => void; onDelete: () => void };

function PostHeader({ post, isAuthor, canReport, onEdit, onDelete }: HeaderProps) {
  const profile = `/profile/${post.author.username}`;
  return (
    <header className="flex items-center gap-3">
      <Link to={profile} tabIndex={-1} aria-hidden="true"><Avatar name={post.author.name} url={post.author.avatarUrl} /></Link>
      <div className="min-w-0 flex-1 leading-tight">
        <Link id={`post-${post.id}-author`} to={profile} className="font-semibold hover:underline">{post.author.name}</Link>
        <p className="truncate text-sm text-gray-500">
          @{post.author.username} ·{" "}
          <Link to={`/posts/${post.id}`} className="hover:underline">
            <RelativeTime value={post.createdAt} />
          </Link>
          {post.editedAt && <span title={`Editado ${formatRelative(post.editedAt)}`}> · editado</span>}
        </p>
      </div>
      {isAuthor && (
        <div className="flex gap-1 text-sm">
          <button type="button" onClick={onEdit} className="rounded px-2 py-1 text-gray-500 hover:bg-gray-100">Editar</button>
          <button type="button" onClick={onDelete} className="rounded px-2 py-1 text-gray-500 hover:bg-red-50 hover:text-red-600">
            Excluir
          </button>
        </div>
      )}
      {canReport && <ReportButton target={{ kind: "post", id: post.id }} className="text-sm" />}
    </header>
  );
}

function CopyLinkButton({ postId }: { postId: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/posts/${postId}`);
      toastStore.success("Link copiado");
    } catch {
      toastStore.error("Não foi possível copiar o link");
    }
  };
  return (
    <button type="button" onClick={() => void copy()} aria-label="Copiar link do post"
      className="ml-auto flex items-center rounded-full px-3 py-1.5 text-gray-500 hover:bg-gray-100">
      <FaLink aria-hidden="true" />
    </button>
  );
}
