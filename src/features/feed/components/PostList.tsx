import type { ReactNode } from "react";
import { useInfiniteScroll } from "../../../shared/lib/useInfiniteScroll";
import { PostSkeleton } from "../../../shared/ui/Skeleton";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { usePosts } from "../api";
import type { FeedScope } from "../cache";
import { PostCard } from "./PostCard";

type PostListProps = { scope: FeedScope; viewerId: string | null; label: string; empty: ReactNode };

/**
 * Infinite list of posts: the next page loads before the reader reaches the end. A "load more"
 * button stays available for keyboard users and for browsers without IntersectionObserver.
 */
export function PostList({ scope, viewerId, label, empty }: PostListProps) {
  const posts = usePosts(scope);
  const items = posts.data?.pages.flatMap((page) => page.items) ?? [];
  const sentinel = useInfiniteScroll({
    hasMore: posts.hasNextPage,
    loading: posts.isFetchingNextPage,
    onLoadMore: () => void posts.fetchNextPage(),
  });

  if (posts.isPending) {
    return <div className="flex flex-col gap-4" aria-busy="true" aria-label={label}>{[0, 1, 2].map((i) => <PostSkeleton key={i} />)}</div>;
  }
  if (posts.isError) {
    return <StatusMessage error={posts.error} />;
  }
  if (items.length === 0) {
    return <>{empty}</>;
  }
  return (
    <section aria-label={label} aria-busy={posts.isFetchingNextPage} className="flex flex-col gap-4">
      {items.map((post) => <PostCard key={post.id} post={post} viewerId={viewerId} />)}
      <div ref={sentinel} />
      {posts.isFetchingNextPage && <PostSkeleton />}
      {posts.hasNextPage && !posts.isFetchingNextPage && (
        <button type="button" onClick={() => void posts.fetchNextPage()}
          className="mx-auto rounded-full px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50">
          Carregar mais
        </button>
      )}
      {!posts.hasNextPage && <p className="py-4 text-center text-sm text-gray-400">Você chegou ao fim.</p>}
    </section>
  );
}
