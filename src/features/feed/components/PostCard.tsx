import { useState, type ReactNode } from "react";
import { FaLink, FaRegComment } from "react-icons/fa";
import { Link } from "react-router";
import type { Post } from "../../../shared/api/types";
import { formatCount, formatRelative } from "../../../shared/lib/format";
import { Avatar } from "../../../shared/ui/Avatar";
import { Menu, MenuItem } from "../../../shared/ui/Menu";
import { RelativeTime } from "../../../shared/ui/RelativeTime";
import { RichText } from "../../../shared/ui/RichText";
import { UnderReviewNotice } from "../../../shared/ui/UnderReviewNotice";
import { toastStore } from "../../../shared/ui/toast";
import { ReportTargetDialog } from "../../moderation";
import { useEditPost } from "../api";
import { CommentsPanel } from "./CommentsPanel";
import { DeletePostDialog } from "./DeletePostDialog";
import { LikeButton } from "./LikeButton";
import { PostEditor } from "./PostEditor";

type PostCardProps = {
  post: Post;
  viewerId: string | null;
  commentsOpen?: boolean;
  onDeleted?: () => void;
  /** `page`: the post on its own page, the author first and the text larger. */
  variant?: Variant;
};

/** In the feed the text comes first and the author under it: people read posts, not names. */
export function PostCard({ post, viewerId, commentsOpen = false, onDeleted, variant = "feed" }: PostCardProps) {
  const [showComments, setShowComments] = useState(commentsOpen);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reporting, setReporting] = useState(false);
  const isAuthor = viewerId === post.author.id;
  const canReport = viewerId !== null && !isAuthor;
  const page = variant === "page";

  const menu = (
    <PostMenu isAuthor={isAuthor} canReport={canReport} onEdit={() => setEditing(true)} onDelete={() => setDeleting(true)} onReport={() => setReporting(true)} />
  );
  const actions = (
    <PostActions post={post} canLike={viewerId !== null} commentsShown={showComments} onToggleComments={() => setShowComments((open) => !open)} />
  );

  return (
    <article aria-labelledby={`post-${post.id}-author`}
      className={`rounded-[20px] bg-white px-5 sm:px-8 ${cardClass[variant]}`}>
      {page && <PostHeader post={post} menu={menu} />}
      {post.underReview && <UnderReviewNotice className="mb-3" />}
      <PostText post={post} variant={variant} editing={editing} onDone={() => setEditing(false)} />
      <PostFooter post={post} actions={actions} menu={page ? null : menu} />
      {showComments && <CommentsPanel postId={post.id} postAuthorId={post.author.id} viewerId={viewerId} />}
      <PostDialogs postId={post.id} deleting={isAuthor && deleting} reporting={reporting} onDeleted={onDeleted}
        onClose={() => { setDeleting(false); setReporting(false); }} />
    </article>
  );
}

type DialogsProps = { postId: string; deleting: boolean; reporting: boolean; onDeleted: (() => void) | undefined; onClose: () => void };

function PostDialogs({ postId, deleting, reporting, onDeleted, onClose }: DialogsProps) {
  return (
    <>
      <DeletePostDialog postId={postId} open={deleting} onClose={onClose} onDeleted={onDeleted} />
      {reporting && <ReportTargetDialog target={{ kind: "post", id: postId }} onClose={onClose} />}
    </>
  );
}

function PostHeader({ post, menu }: { post: Post; menu: ReactNode }) {
  return <div className="mb-5 flex items-center gap-3"><Author post={post} /><span className="ml-auto">{menu}</span></div>;
}

/** On the post's page the author is already at the top, so the footer holds only the actions. */
function PostFooter({ post, actions, menu }: { post: Post; actions: ReactNode; menu: ReactNode }) {
  if (menu === null) return <footer className="mt-4 flex items-center text-sm">{actions}</footer>;
  return (
    <footer className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <Author post={post} className="flex-[1_1_13rem]" />
      <div className="ml-auto flex items-center gap-1">{actions}{menu}</div>
    </footer>
  );
}

function PostText({ post, variant, editing, onDone }: { post: Post; variant: Variant; editing: boolean; onDone: () => void }) {
  const edit = useEditPost(post.id);
  if (!editing) return <RichText text={post.content} className={textClass[variant]} />;
  return (
    <PostEditor initial={post.content} label="Editar post" submitLabel="Salvar" pending={edit.isPending}
      error={edit.error} onCancel={onDone}
      onSubmit={async (content) => { await edit.mutateAsync(content); onDone(); }} />
  );
}

type Variant = "feed" | "page";

const cardClass = { feed: "pt-6 pb-4 sm:pt-7", page: "pt-7 pb-5 sm:pt-8" };

const textClass = {
  feed: "text-[1.0625rem] leading-relaxed sm:text-lg",
  page: "text-xl leading-relaxed sm:text-[1.375rem]",
};

type MenuProps = { isAuthor: boolean; canReport: boolean; onEdit: () => void; onDelete: () => void; onReport: () => void };

function PostMenu({ isAuthor, canReport, onEdit, onDelete, onReport }: MenuProps) {
  if (!isAuthor && !canReport) return null;
  return (
    <Menu label="Mais opções do post">
      {(close) => isAuthor ? (
        <>
          <MenuItem onClick={() => { close(); onEdit(); }}>Editar</MenuItem>
          <MenuItem danger onClick={() => { close(); onDelete(); }}>Excluir</MenuItem>
        </>
      ) : (
        <MenuItem label="Denunciar post" onClick={() => { close(); onReport(); }}>Denunciar</MenuItem>
      )}
    </Menu>
  );
}

type ActionsProps = { post: Post; canLike: boolean; commentsShown: boolean; onToggleComments: () => void };

function PostActions({ post, canLike, commentsShown, onToggleComments }: ActionsProps) {
  return (
    <div className="flex items-center gap-1 text-gray-600">
      <LikeButton post={post} canLike={canLike} />
      <button type="button" aria-expanded={commentsShown} onClick={onToggleComments}
        className="flex min-h-10 items-center gap-2 rounded-full px-3 hover:bg-gray-100">
        <FaRegComment aria-hidden="true" />
        <span className="tabular-nums">{formatCount(post.commentCount)}</span>
        <span className="sr-only">comentários</span>
      </button>
      <CopyLinkButton postId={post.id} />
    </div>
  );
}

function Author({ post, className = "flex-1" }: { post: Post; className?: string }) {
  const profile = `/profile/${post.author.username}`;
  return (
    <div className={`flex min-w-0 items-center gap-3 ${className}`}>
      <Link to={profile} tabIndex={-1} aria-hidden="true"><Avatar name={post.author.name} url={post.author.avatarUrl} /></Link>
      <div className="min-w-0 leading-tight">
        <Link id={`post-${post.id}-author`} to={profile} className="text-base font-bold hover:underline">{post.author.name}</Link>
        <p className="truncate text-sm text-gray-600">
          @{post.author.username} ·{" "}
          <Link to={`/posts/${post.id}`} className="hover:underline">
            <RelativeTime value={post.createdAt} />
          </Link>
          {post.editedAt && <span title={`Editado ${formatRelative(post.editedAt)}`}> · editado</span>}
        </p>
      </div>
    </div>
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
      className="grid size-10 place-items-center rounded-full hover:bg-gray-100">
      <FaLink aria-hidden="true" />
    </button>
  );
}
