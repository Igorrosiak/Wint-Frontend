import { useState } from "react";
import { useFollow, useFollowStats } from "../api";

type FollowButtonProps = { userId: string; name: string };

/** Follow toggle for a profile. While following, hovering shows the unfollow action. */
export function FollowButton({ userId, name }: FollowButtonProps) {
  const stats = useFollowStats(userId);
  const follow = useFollow(userId);
  const [hover, setHover] = useState(false);
  const following = stats.data?.followedByMe ?? false;

  return (
    <button
      type="button"
      aria-pressed={following}
      aria-label={following ? `Deixar de seguir ${name}` : `Seguir ${name}`}
      disabled={!stats.data}
      onClick={() => follow.mutate(!following)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`min-h-11 min-w-28 rounded-full px-5 font-semibold transition disabled:opacity-60 ${
        following
          ? "border border-gray-300 bg-white text-gray-800 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          : "bg-brand-900 text-white hover:bg-brand-700"
      }`}
    >
      {following ? (hover ? "Deixar de seguir" : "Seguindo") : "Seguir"}
    </button>
  );
}
