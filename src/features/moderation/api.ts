import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../shared/api/client";
import { errorMessage, unwrap } from "../../shared/api/problem";
import type {
  CursorPage, Report, ReportDecision, ReportReason, ReportVerdict, SuspendedAccount, UserSummary,
} from "../../shared/api/types";
import { toastStore } from "../../shared/ui/toast";

const PAGE_SIZE = 20;

export const moderationKeys = {
  blocked: ["moderation", "blocked"] as const,
  status: (userId: string) => ["moderation", "blocked", userId] as const,
  queue: ["moderation", "queue"] as const,
  suspended: ["moderation", "suspended"] as const,
};

/** What can be reported, and where its report goes. */
export type ReportTarget = { kind: "post" | "comment" | "user"; id: string };

export const reasons: { value: ReportReason; label: string }[] = [
  { value: "SPAM", label: "Spam ou golpe" },
  { value: "HARASSMENT", label: "Assédio ou bullying" },
  { value: "HATE", label: "Discurso de ódio" },
  { value: "MISINFORMATION", label: "Informação falsa" },
  { value: "INAPPROPRIATE", label: "Conteúdo impróprio" },
  { value: "OTHER", label: "Outro motivo" },
];

export const reasonLabel = (reason: ReportReason) => reasons.find((item) => item.value === reason)?.label ?? reason;

async function fileReport(target: ReportTarget, body: { reason: ReportReason; details: string | null }) {
  const id = { params: { path: { id: target.id } }, body };
  if (target.kind === "post") return unwrap(await api.POST("/api/v1/posts/{id}/report", id));
  if (target.kind === "comment") return unwrap(await api.POST("/api/v1/comments/{id}/report", id));
  return unwrap(await api.POST("/api/v1/users/{userId}/report", { params: { path: { userId: target.id } }, body }));
}

export function useReport(target: ReportTarget) {
  return useMutation({
    mutationFn: (body: { reason: ReportReason; details: string | null }) => fileReport(target, body),
    onSuccess: () => toastStore.success("Denúncia enviada. Obrigado por ajudar a manter a Wint segura."),
  });
}

export function useBlockStatus(userId: string, enabled: boolean) {
  return useQuery({
    queryKey: moderationKeys.status(userId),
    queryFn: async () => unwrap(await api.GET("/api/v1/users/me/blocks/{userId}", { params: { path: { userId } } })),
    enabled,
    select: (status) => status.blocked,
  });
}

/**
 * A block changes what almost every list shows (feeds, comments, suggestions, follow counts), so
 * everything cached is refetched afterwards. Blocking is rare enough for that to be cheap.
 */
export function useBlock(userId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (block: boolean) => {
      const request = { params: { path: { userId } } };
      return unwrap(await (block
        ? api.PUT("/api/v1/users/me/blocks/{userId}", request)
        : api.DELETE("/api/v1/users/me/blocks/{userId}", request)));
    },
    onSuccess: (_, block) => {
      client.setQueryData(moderationKeys.status(userId), { blocked: block });
      toastStore.success(block ? "Usuário bloqueado" : "Usuário desbloqueado");
      const status = moderationKeys.status(userId);
      void client.invalidateQueries({
        predicate: (query) => query.queryKey.length !== status.length || query.queryKey.some((part, i) => part !== status[i]),
      });
    },
    onError: (error) => toastStore.error(errorMessage(error)),
  });
}

export function useBlockedUsers() {
  return useInfiniteQuery({
    queryKey: moderationKeys.blocked,
    queryFn: async ({ pageParam }): Promise<CursorPage<UserSummary>> => {
      const query = { limit: PAGE_SIZE, ...(pageParam ? { cursor: pageParam } : {}) };
      return unwrap(await api.GET("/api/v1/users/me/blocks", { params: { query } }));
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useReportQueue() {
  return useInfiniteQuery({
    queryKey: moderationKeys.queue,
    queryFn: async ({ pageParam }): Promise<CursorPage<Report>> => {
      const query = { limit: PAGE_SIZE, ...(pageParam ? { cursor: pageParam } : {}) };
      return unwrap(await api.GET("/api/v1/admin/reports", { params: { query } }));
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

const verdictDone: Record<ReportVerdict, string> = {
  DISMISS: "Denúncia arquivada",
  REMOVE: "Conteúdo removido",
  SUSPEND: "Conta suspensa",
};

/** One verdict resolves every open report about the same item, so the whole queue is reloaded. */
export function useDecide() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, verdict, suspensionDays = null }: { id: string } & Pick<ReportDecision, "verdict"> & Partial<ReportDecision>) =>
      unwrap(await api.PUT("/api/v1/admin/reports/{id}", { params: { path: { id } }, body: { verdict, suspensionDays } })),
    onSuccess: (_, { verdict }) => {
      toastStore.success(verdictDone[verdict]);
      void client.invalidateQueries({ queryKey: moderationKeys.queue });
      if (verdict === "SUSPEND") void client.invalidateQueries({ queryKey: moderationKeys.suspended });
    },
    onError: (error) => toastStore.error(errorMessage(error)),
  });
}

export function useSuspendedAccounts() {
  return useInfiniteQuery({
    queryKey: moderationKeys.suspended,
    queryFn: async ({ pageParam }): Promise<CursorPage<SuspendedAccount>> => {
      const query = { limit: PAGE_SIZE, ...(pageParam ? { cursor: pageParam } : {}) };
      return unwrap(await api.GET("/api/v1/admin/suspensions", { params: { query } }));
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useReinstate() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) =>
      unwrap(await api.DELETE("/api/v1/admin/suspensions/{userId}", { params: { path: { userId } } })),
    onSuccess: () => {
      toastStore.success("Conta reativada");
      void client.invalidateQueries({ queryKey: moderationKeys.suspended });
    },
    onError: (error) => toastStore.error(errorMessage(error)),
  });
}
