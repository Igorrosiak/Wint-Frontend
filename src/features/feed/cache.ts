import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type { CursorPage, Post } from "../../shared/api/types";

export type FeedScope =
  | { kind: "feed" }
  | { kind: "explore" }
  | { kind: "user"; userId: string }
  | { kind: "tag"; tag: string };
export type PostPages = InfiniteData<CursorPage<Post>, string | undefined>;

export const postKeys = {
  all: ["posts"] as const,
  lists: ["posts", "list"] as const,
  tagged: ["posts", "list", "tag"] as const,
  list: (scope: FeedScope) => {
    switch (scope.kind) {
      case "user":
        return ["posts", "list", "user", scope.userId] as const;
      case "tag":
        return ["posts", "list", "tag", scope.tag] as const;
      default:
        return ["posts", "list", scope.kind] as const;
    }
  },
  head: (scope: FeedScope) => ["posts", "head", ...postKeys.list(scope).slice(2)] as const,
  detail: (id: string) => ["posts", "detail", id] as const,
  comments: (id: string) => ["posts", "comments", id] as const,
};

function mapPages(data: PostPages | undefined, map: (items: Post[]) => Post[]): PostPages | undefined {
  return data && { ...data, pages: data.pages.map((page) => ({ ...page, items: map(page.items) })) };
}

/** Applies a change to a post wherever it is cached: every list it appears in and its detail. */
export function updatePost(client: QueryClient, postId: string, update: (post: Post) => Post) {
  client.setQueriesData<PostPages>({ queryKey: postKeys.lists }, (data) =>
    mapPages(data, (items) => items.map((post) => (post.id === postId ? update(post) : post))),
  );
  client.setQueryData<Post>(postKeys.detail(postId), (post) => post && update(post));
}

export function removePost(client: QueryClient, postId: string) {
  client.setQueriesData<PostPages>({ queryKey: postKeys.lists }, (data) =>
    mapPages(data, (items) => items.filter((post) => post.id !== postId)),
  );
  client.removeQueries({ queryKey: postKeys.detail(postId) });
}

/** Shows a just-published post at the top of the lists it belongs to, without refetching them. */
export function prependPost(client: QueryClient, post: Post) {
  const scopes: FeedScope[] = [{ kind: "feed" }, { kind: "explore" }, { kind: "user", userId: post.author.id }];
  for (const scope of scopes) {
    client.setQueryData<PostPages>(postKeys.list(scope), (data) => {
      const [first, ...rest] = data?.pages ?? [];
      return data && first ? { ...data, pages: [{ ...first, items: [post, ...first.items] }, ...rest] } : data;
    });
  }
}

/** A post already loaded in some list, so its detail page can render instantly. */
export function findCachedPost(client: QueryClient, postId: string): Post | undefined {
  for (const [, data] of client.getQueriesData<PostPages>({ queryKey: postKeys.lists })) {
    const found = data?.pages.flatMap((page) => page.items).find((post) => post.id === postId);
    if (found) {
      return found;
    }
  }
  return undefined;
}
