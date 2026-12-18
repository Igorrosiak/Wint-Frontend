import { useEffect, useEffectEvent, useRef } from "react";

type Options = { hasMore: boolean; loading: boolean; onLoadMore: () => void; rootMargin?: string };

/**
 * Calls `onLoadMore` when the returned sentinel element nears the viewport. Loads start before
 * the user reaches the end (rootMargin), so scrolling rarely waits for the network.
 */
export function useInfiniteScroll({ hasMore, loading, onLoadMore, rootMargin = "600px" }: Options) {
  const sentinel = useRef<HTMLDivElement>(null);
  const loadMore = useEffectEvent(onLoadMore);

  useEffect(() => {
    const element = sentinel.current;
    if (!element || !hasMore || loading || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMore();
        }
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasMore, loading, rootMargin]);

  return sentinel;
}
