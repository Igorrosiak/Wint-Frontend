import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { api } from "../../shared/api/client";
import { errorMessage, unwrap } from "../../shared/api/problem";
import type { Comment, CursorPage, LikeState, Post } from "../../shared/api/types";
import { toastStore } from "../../shared/ui/toast";
import { findCachedPost, postKeys, prependPost, removePost, updatePost, type FeedScope } from "./cache";

const PAGE_SIZE = 10;

const pageQuery = (cursor: string | undefined, limit: number) => ({ limit, ...(cursor ? { cursor } : {}) });

async function fetchPosts(scope: FeedScope, cursor: string | undefined, limit = PAGE_SIZE): Promise<CursorPage<Post>> {
  const query = pageQuery(cursor, limit);
  if (scope.kind === "feed") {
    return unwrap(await api.GET("/api/v1/feed", { params: { query } }));
  }
  if (scope.kind === "explore") {
    return unwrap(await api.GET("/api/v1/posts", { params: { query } }));
  }
  if (scope.kind === "tag") {
    return unwrap(await api.GET("/api/v1/hashtags/{tag}/posts", { params: { path: { tag: scope.tag }, query } }));
  }
  return unwrap(await api.GET("/api/v1/users/{userId}/posts", { params: { path: { userId: scope.userId }, query } }));
}

export const trendingKey = ["hashtags", "trending"] as const;

/** The tags the most people used this week; refreshed every few minutes, it moves slowly. */
export function useTrendingTags() {
  return useQuery({
    queryKey: trendingKey,
    queryFn: async () => unwrap(await api.GET("/api/v1/hashtags/trending")),
    staleTime: 5 * 60_000,
  });
}

/** A post's tags may have changed: the tag pages and the trending list are refetched when next shown. */
function invalidateTags(client: QueryClient) {
  void client.invalidateQueries({ queryKey: postKeys.tagged });
  void client.invalidateQueries({ queryKey: trendingKey });
}

export function usePosts(scope: FeedScope, enabled = true) {
  return useInfiniteQuery({
    queryKey: postKeys.list(scope),
    queryFn: ({ pageParam }) => fetchPosts(scope, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled,
  });
}

/** Polls the newest post every minute so the feed can offer "new posts" without moving the reader. */
export function useNewestPostId(scope: FeedScope, enabled: boolean, refetchInterval: number | false) {
  return useQuery({
    queryKey: postKeys.head(scope),
    queryFn: async () => (await fetchPosts(scope, undefined, 1)).items[0]?.id ?? null,
    refetchInterval,
    enabled,
  });
}

export function usePost(id: string) {
  const client = useQueryClient();
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: async () => unwrap(await api.GET("/api/v1/posts/{id}", { params: { path: { id } } })),
    initialData: () => findCachedPost(client, id),
  });
}

export function usePublishPost() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (content: string) => unwrap(await api.POST("/api/v1/posts", { body: { content } })),
    onSuccess: (post) => {
      prependPost(client, post);
      invalidateTags(client);
    },
  });
}

export function useEditPost(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (content: string) =>
      unwrap(await api.PUT("/api/v1/posts/{id}", { params: { path: { id } }, body: { content } })),
    onSuccess: (post) => {
      updatePost(client, id, () => post);
      invalidateTags(client);
    },
  });
}

export function useDeletePost(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => unwrap(await api.DELETE("/api/v1/posts/{id}", { params: { path: { id } } })),
    onSuccess: () => removePost(client, id),
  });
}

const likeDelta = (liked: boolean) => (post: Post): Post => ({
  ...post,
  likedByMe: liked,
  likeCount: Math.max(0, post.likeCount + (liked ? 1 : -1)),
});

/**
 * Optimistic like: the heart and the counter change on click. The server's answer then sets the
 * real count; on failure the change is undone. Requests for one post run one at a time (scope),
 * so fast double taps cannot arrive out of order.
 */
export function useToggleLike(postId: string) {
  const client = useQueryClient();
  return useMutation({
    scope: { id: `like:${postId}` },
    mutationFn: async (like: boolean): Promise<LikeState> => {
      const request = { params: { path: { id: postId } } };
      return unwrap(await (like ? api.PUT("/api/v1/posts/{id}/like", request) : api.DELETE("/api/v1/posts/{id}/like", request)));
    },
    onMutate: (like) => updatePost(client, postId, likeDelta(like)),
    onSuccess: (state) =>
      updatePost(client, postId, (post) => ({ ...post, likeCount: state.likeCount, likedByMe: state.likedByMe })),
    onError: (error, like) => {
      updatePost(client, postId, likeDelta(!like));
      toastStore.error(errorMessage(error));
    },
  });
}

export function useComments(postId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: postKeys.comments(postId),
    queryFn: async ({ pageParam }): Promise<CursorPage<Comment>> =>
      unwrap(await api.GET("/api/v1/posts/{postId}/comments", {
        params: { path: { postId }, query: pageQuery(pageParam, PAGE_SIZE) },
      })),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled,
  });
}

export function useAddComment(postId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (content: string) =>
      unwrap(await api.POST("/api/v1/posts/{postId}/comments", { params: { path: { postId } }, body: { content } })),
    onSuccess: async (comment) => {
      updatePost(client, postId, (post) => ({ ...post, commentCount: post.commentCount + 1 }));
      await client.invalidateQueries({ queryKey: postKeys.comments(postId) });
      return comment;
    },
  });
}

export function useDeleteComment(postId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => unwrap(await api.DELETE("/api/v1/comments/{id}", { params: { path: { id } } })),
    onSuccess: async () => {
      updatePost(client, postId, (post) => ({ ...post, commentCount: Math.max(0, post.commentCount - 1) }));
      await client.invalidateQueries({ queryKey: postKeys.comments(postId) });
    },
    onError: (error) => toastStore.error(errorMessage(error)),
  });
}
