import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { api } from "../../shared/api/client";
import { unwrap } from "../../shared/api/problem";
import type { CursorPage, Notification, UnreadCount } from "../../shared/api/types";

const PAGE_SIZE = 20;

export const notificationKeys = {
  all: ["notifications"] as const,
  inbox: ["notifications", "inbox"] as const,
  unread: ["notifications", "unread"] as const,
};

type Inbox = InfiniteData<CursorPage<Notification>, string | undefined>;

export function useUnreadCount(enabled: boolean) {
  return useQuery({
    queryKey: notificationKeys.unread,
    queryFn: async () => unwrap(await api.GET("/api/v1/notifications/unread-count")),
    enabled,
    select: (unread) => unread.count,
  });
}

export function useInbox() {
  return useInfiniteQuery({
    queryKey: notificationKeys.inbox,
    queryFn: async ({ pageParam }): Promise<CursorPage<Notification>> => {
      const query = { limit: PAGE_SIZE, ...(pageParam ? { cursor: pageParam } : {}) };
      return unwrap(await api.GET("/api/v1/notifications", { params: { query } }));
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

/**
 * Clears the badge. The list keeps its highlights until it is loaded again, so the reader still
 * sees which notifications are new.
 */
export function useMarkAllRead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => unwrap(await api.PUT("/api/v1/notifications/read")),
    onSuccess: () => client.setQueryData<UnreadCount>(notificationKeys.unread, { count: 0 }),
  });
}

/** Cache updates for live events: a new notification goes on top of the inbox, the badge takes the server's count. */
export const liveCache = {
  received(client: ReturnType<typeof useQueryClient>, notification: Notification, unreadCount: number) {
    // The event's count is the newest: a fetch still in flight must not overwrite it with an older one.
    void client.cancelQueries({ queryKey: notificationKeys.unread });
    client.setQueryData<UnreadCount>(notificationKeys.unread, { count: unreadCount });
    client.setQueryData<Inbox>(notificationKeys.inbox, (inbox) => {
      const [first, ...rest] = inbox?.pages ?? [];
      if (!inbox || !first || first.items.some((item) => item.id === notification.id)) return inbox;
      return { ...inbox, pages: [{ ...first, items: [notification, ...first.items] }, ...rest] };
    });
  },
  read(client: ReturnType<typeof useQueryClient>) {
    void client.cancelQueries({ queryKey: notificationKeys.unread });
    client.setQueryData<UnreadCount>(notificationKeys.unread, { count: 0 });
  },
  reconnected(client: ReturnType<typeof useQueryClient>) {
    void client.invalidateQueries({ queryKey: notificationKeys.all });
  },
};
