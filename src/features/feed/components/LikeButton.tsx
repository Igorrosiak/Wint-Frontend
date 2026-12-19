import { FaHeart, FaRegHeart } from "react-icons/fa";
import type { Post } from "../../../shared/api/types";
import { formatCount } from "../../../shared/lib/format";
import { useToggleLike } from "../api";

export function LikeButton({ post, canLike }: { post: Post; canLike: boolean }) {
  const toggle = useToggleLike(post.id);
  const Icon = post.likedByMe ? FaHeart : FaRegHeart;
  return (
    <button
      type="button"
      aria-pressed={post.likedByMe}
      aria-label={post.likedByMe ? "Descurtir" : "Curtir"}
      title={canLike ? undefined : "Entre para curtir"}
      disabled={!canLike}
      onClick={() => toggle.mutate(!post.likedByMe)}
      className={`flex items-center gap-2 rounded-full px-3 py-1.5 transition active:scale-90 disabled:cursor-not-allowed ${
        post.likedByMe ? "text-rose-600 hover:bg-rose-50" : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      <Icon aria-hidden="true" />
      <span className="tabular-nums">{formatCount(post.likeCount)}</span>
    </button>
  );
}
