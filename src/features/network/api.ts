import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../shared/api/client";
import { errorMessage, unwrap } from "../../shared/api/problem";
import type { CursorPage, FollowStats, UserSummary } from "../../shared/api/types";
import { toastStore } from "../../shared/ui/toast";

export type UserListKind = "followers" | "following";

export const networkKeys = {
  all: ["network"] as const,
  stats: (userId: string) => ["network", "stats", userId] as const,
  list: (userId: string, kind: UserListKind) => ["network", kind, userId] as const,
  suggestions: ["network", "suggestions"] as const,
};

export function useFollowStats(userId: string) {
  return useQuery({
    queryKey: networkKeys.stats(userId),
    queryFn: async () => unwrap(await api.GET("/api/v1/users/{userId}/follow-stats", { params: { path: { userId } } })),
  });
}

/**
 * Optimistic follow / unfollow: the button and the follower count change on click and are undone
 * if the request fails. Afterwards the feed is refreshed, since its content depends on who you follow.
 */
export function useFollow(userId: string) {
  const client = useQueryClient();
  const adjust = (follow: boolean) =>
    client.setQueryData<FollowStats>(networkKeys.stats(userId), (stats) =>
      stats && { ...stats, followedByMe: follow, followers: Math.max(0, stats.followers + (follow ? 1 : -1)) });
  return useMutation({
    scope: { id: `follow:${userId}` },
    mutationFn: async (follow: boolean) => {
      const request = { params: { path: { userId } } };
      return unwrap(await (follow
        ? api.PUT("/api/v1/users/me/following/{userId}", request)
        : api.DELETE("/api/v1/users/me/following/{userId}", request)));
    },
    onMutate: (follow) => adjust(follow),
    onError: (error, follow) => {
      adjust(!follow);
      toastStore.error(errorMessage(error));
    },
    onSettled: () => Promise.all([
      client.invalidateQueries({ queryKey: networkKeys.all }),
      client.invalidateQueries({ queryKey: ["posts", "list", "feed"] }),
    ]),
  });
}

export function useUserList(userId: string, kind: UserListKind, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: networkKeys.list(userId, kind),
    queryFn: async ({ pageParam }): Promise<CursorPage<UserSummary>> => {
      const query = { limit: 20, ...(pageParam ? { cursor: pageParam } : {}) };
      const request = { params: { path: { userId }, query } };
      return unwrap(await (kind === "followers"
        ? api.GET("/api/v1/users/{userId}/followers", request)
        : api.GET("/api/v1/users/{userId}/following", request)));
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled,
  });
}

export function useSuggestions() {
  return useQuery({
    queryKey: networkKeys.suggestions,
    queryFn: async () => unwrap(await api.GET("/api/v1/users/me/suggestions", { params: { query: { limit: 5 } } })),
    staleTime: 5 * 60_000,
  });
}
