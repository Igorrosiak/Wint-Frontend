import type { InfiniteData } from "@tanstack/react-query";
import type { CursorPage } from "./types";

/** How every cursor-paginated list of the API walks its pages; spread into `useInfiniteQuery`. */
export const cursorPaging = {
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (last: CursorPage<unknown>) => last.nextCursor ?? undefined,
};

export const pageQuery = (cursor: string | undefined, limit: number) => ({ limit, ...(cursor ? { cursor } : {}) });

/** The items of every page loaded so far, in order. */
export const itemsOf = <T>(data: InfiniteData<CursorPage<T>, unknown> | undefined): T[] =>
  data?.pages.flatMap((page) => page.items) ?? [];
