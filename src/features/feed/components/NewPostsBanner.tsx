import { useQueryClient } from "@tanstack/react-query";
import { useNewestPostId, usePosts } from "../api";
import { postKeys, type FeedScope } from "../cache";

/**
 * When newer posts exist, offers to show them instead of pushing them in: the reader's position
 * never jumps while they read.
 */
export function NewPostsBanner({ scope }: { scope: FeedScope }) {
  const client = useQueryClient();
  const loadedTop = usePosts(scope).data?.pages[0]?.items[0]?.id;
  const newest = useNewestPostId(scope, loadedTop !== undefined);
  // UUIDv7 ids sort by creation time, so a greater id is a newer post.
  const hasNewer = Boolean(newest.data && loadedTop && newest.data > loadedTop);

  if (!hasNewer) {
    return null;
  }
  const showNewest = async () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    await client.resetQueries({ queryKey: postKeys.list(scope) });
  };
  return (
    <div className="sticky top-20 z-10 flex justify-center">
      <button type="button" onClick={() => void showNewest()}
        className="rounded-full bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-brand-900">
        Novos posts — mostrar
      </button>
    </div>
  );
}
