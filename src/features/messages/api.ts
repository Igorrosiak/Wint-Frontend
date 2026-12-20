import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { api } from "../../shared/api/client";
import { ApiError, unwrap } from "../../shared/api/problem";
import type { Conversation, CursorPage, Message, SocketEventMap, UserProfile } from "../../shared/api/types";

const INBOX_PAGE = 20;
const HISTORY_PAGE = 30;

export const messageKeys = {
  all: ["messages"] as const,
  inbox: ["messages", "inbox"] as const,
  unread: ["messages", "unread"] as const,
  conversation: (id: string) => ["messages", "conversation", id] as const,
  history: (id: string) => ["messages", "history", id] as const,
  with: (userId: string) => ["messages", "with", userId] as const,
  person: (username: string) => ["messages", "person", username] as const,
};

type Pages<T> = InfiniteData<CursorPage<T>, string | undefined>;

export function useUnreadConversations(enabled: boolean) {
  return useQuery({
    queryKey: messageKeys.unread,
    queryFn: async () => unwrap(await api.GET("/api/v1/conversations/unread-count")),
    enabled,
    select: (unread) => unread.count,
  });
}

export function useInbox() {
  return useInfiniteQuery({
    queryKey: messageKeys.inbox,
    queryFn: async ({ pageParam }): Promise<CursorPage<Conversation>> => {
      const query = { limit: INBOX_PAGE, ...(pageParam ? { cursor: pageParam } : {}) };
      return unwrap(await api.GET("/api/v1/conversations", { params: { query } }));
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useConversation(id: string) {
  return useQuery({
    queryKey: messageKeys.conversation(id),
    queryFn: async () => unwrap(await api.GET("/api/v1/conversations/{id}", { params: { path: { id } } })),
  });
}

/** Newest first, as the API pages it; the thread shows it reversed. */
export function useHistory(id: string) {
  return useInfiniteQuery({
    queryKey: messageKeys.history(id),
    queryFn: async ({ pageParam }): Promise<CursorPage<Message>> => {
      const query = { limit: HISTORY_PAGE, ...(pageParam ? { cursor: pageParam } : {}) };
      return unwrap(await api.GET("/api/v1/conversations/{id}/messages", { params: { path: { id }, query } }));
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

/** Your conversation with someone, or null when you have none yet. */
export function useConversationWith(userId: string | undefined) {
  return useQuery({
    queryKey: messageKeys.with(userId ?? ""),
    queryFn: async () => {
      try {
        return unwrap(await api.GET("/api/v1/conversations/with/{otherId}", { params: { path: { otherId: userId ?? "" } } }));
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    enabled: Boolean(userId),
  });
}

export function usePerson(username: string) {
  return useQuery({
    queryKey: messageKeys.person(username),
    queryFn: async () => unwrap(await api.GET("/api/v1/users/{username}", { params: { path: { username } } })) as UserProfile,
  });
}

export function useSendMessage(conversationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: string) => unwrap(await api.POST("/api/v1/conversations/{id}/messages", {
      params: { path: { id: conversationId } }, body: { body },
    })),
    onSuccess: (message) => messageCache.received(client, message),
  });
}

export function useStartConversation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ recipientId, body }: { recipientId: string; body: string }) =>
      unwrap(await api.POST("/api/v1/conversations", { body: { recipientId, body } })),
    onSuccess: (message) => messageCache.received(client, message),
  });
}

export function useMarkRead(conversationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (messageId: string) => unwrap(await api.PUT("/api/v1/conversations/{id}/read", {
      params: { path: { id: conversationId } }, body: { messageId },
    })),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: messageKeys.unread });
      void client.invalidateQueries({ queryKey: messageKeys.inbox });
    },
  });
}

/** Cache updates for socket frames and our own sends. */
export const messageCache = {
  received(client: QueryClient, message: Message) {
    client.setQueryData<Pages<Message>>(messageKeys.history(message.conversationId), (history) => {
      const [first, ...rest] = history?.pages ?? [];
      if (!history || !first || history.pages.some((page) => page.items.some((item) => item.id === message.id))) {
        return history;
      }
      return { ...history, pages: [{ ...first, items: [message, ...first.items] }, ...rest] };
    });
    void client.invalidateQueries({ queryKey: messageKeys.inbox });
    void client.invalidateQueries({ queryKey: messageKeys.unread });
  },
  read(client: QueryClient, { conversationId, userId, messageId }: SocketEventMap["read"], me: string) {
    if (userId === me) {
      // Read in another tab.
      void client.invalidateQueries({ queryKey: messageKeys.unread });
      void client.invalidateQueries({ queryKey: messageKeys.inbox });
      return;
    }
    client.setQueryData<Conversation>(messageKeys.conversation(conversationId), (conversation) =>
      conversation && { ...conversation, otherLastReadMessageId: messageId });
  },
  reconnected(client: QueryClient) {
    void client.invalidateQueries({ queryKey: messageKeys.all });
  },
};
