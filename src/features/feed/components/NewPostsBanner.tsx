import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLiveEvent } from "../../../shared/api/live";
import { useNewestPostId, usePosts } from "../api";
import { postKeys, type FeedScope } from "../cache";

/** Live counts say how many; a poll only knows there is something newer. */
function bannerLabel(count: number): string {
  if (count === 0) return "Novos posts — mostrar";
  return count === 1 ? "Mostrar 1 novo post" : `Mostrar ${count} novos posts`;
}

/**
 * Offers newer posts instead of pushing them in, so the reader's position never jumps.
 *
 * The "Seguindo" feed learns about new posts from live events, as they happen, and counts them.
 * "Explorar" (everyone's posts, also for visitors) would be too much to push to every reader, so
 * it checks the newest post once a minute instead.
 */
export function NewPostsBanner({ scope }: { scope: FeedScope }) {
  const client = useQueryClient();
  const live = scope.kind === "feed";
  const loadedTop = usePosts(scope).data?.pages[0]?.items[0]?.id;
  const newest = useNewestPostId(scope, loadedTop !== undefined, live ? false : 60_000);
  const [incoming, setIncoming] = useState<string[]>([]);

  useLiveEvent("post", ({ postId }) => {
    if (live && loadedTop && postId > loadedTop) {
      setIncoming((ids) => (ids.includes(postId) ? ids : [...ids, postId]));
    }
  });
  // After a reconnection, events may have been missed: check the newest post once.
  useLiveEvent("ready", () => {
    if (live) void newest.refetch();
  });

  // UUIDv7 ids sort by creation time, so a greater id is a newer post.
  const polledNewer = Boolean(newest.data && loadedTop && newest.data > loadedTop);
  if (incoming.length === 0 && !polledNewer) {
    return null;
  }
  const showNewest = async () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setIncoming([]);
    await client.resetQueries({ queryKey: postKeys.list(scope) });
  };
  return (
    <div className="sticky top-20 z-10 flex justify-center">
      <button type="button" onClick={() => void showNewest()}
        className="min-h-11 rounded-full bg-brand-500 px-5 text-sm font-semibold text-white shadow-lg hover:bg-brand-600">
        {bannerLabel(incoming.length)}
      </button>
    </div>
  );
}
