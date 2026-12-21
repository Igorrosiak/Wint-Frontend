import { useMutation, useQueryClient } from "@tanstack/react-query";
import { flushSync } from "react-dom";
import { api } from "../../shared/api/client";
import { unwrap } from "../../shared/api/problem";
import { sessionStore } from "../../shared/api/session";

export type Closing = "deactivation" | "deletion";

const notices: Record<Closing, string> = {
  deactivation: "Sua conta foi desativada. Para voltar, é só entrar de novo.",
  deletion: "Sua conta e tudo o que era seu foram excluídos.",
};

/** Closes the account, then leaves nothing of it in this tab: no session, no cached data. */
export function useCloseAccount(kind: Closing, onClosed: (notice: string) => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (password: string) => {
      const body = { password };
      return unwrap(await (kind === "deletion"
        ? api.POST("/api/v1/users/me/deletion", { body })
        : api.POST("/api/v1/users/me/deactivation", { body })));
    },
    onSuccess: () => {
      // The page must know why before the session ends, or it would redirect without the notice.
      flushSync(() => onClosed(notices[kind]));
      sessionStore.signOut();
      client.clear();
    },
  });
}
