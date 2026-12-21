import { useMutation, useQueryClient } from "@tanstack/react-query";
import { flushSync } from "react-dom";
import { api } from "../../shared/api/client";
import { unwrap } from "../../shared/api/problem";
import { sessionStore } from "../../shared/api/session";
import { formatDate } from "../../shared/lib/format";

export type Closing = "deactivation" | "deletion";

/** Asks the API to close the account; returns what to tell the person afterwards. */
async function closeAccount(kind: Closing, password: string): Promise<string> {
  const body = { password };
  if (kind === "deactivation") {
    unwrap(await api.POST("/api/v1/users/me/deactivation", { body }));
    return "Sua conta foi desativada. Para voltar, é só entrar de novo.";
  }
  const { dueAt } = unwrap(await api.POST("/api/v1/users/me/deletion", { body }));
  return `Sua conta será excluída em ${formatDate(dueAt)}. Mudou de ideia? É só entrar de novo antes disso.`;
}

/** Closes the account, then leaves nothing of it in this tab: no session, no cached data. */
export function useCloseAccount(kind: Closing, onClosed: (notice: string) => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (password: string) => closeAccount(kind, password),
    onSuccess: (notice) => {
      // The page must know why before the session ends, or it would redirect without the notice.
      flushSync(() => onClosed(notice));
      sessionStore.signOut();
      client.clear();
    },
  });
}
