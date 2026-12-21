import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../shared/api/problem";
import { sessionStore } from "../shared/api/session";

/** Client errors (4xx) are final; only network and server errors are retried. */
const retry = (failureCount: number, error: unknown) =>
  !(error instanceof ApiError && error.status < 500) && failureCount < 2;

const signedInUserId = () => {
  const session = sessionStore.getSnapshot();
  return session.status === "authenticated" ? session.user.id : null;
};

/**
 * The app's query cache, emptied whenever someone else is signed in. Most responses depend on the
 * reader (likes, blocks, messages), so nothing may survive from one account to the next.
 */
export function createQueryClient(): QueryClient {
  const client = new QueryClient({ defaultOptions: { queries: { retry, staleTime: 30_000 } } });
  let userId = signedInUserId();
  sessionStore.subscribe(() => {
    const next = signedInUserId();
    if (next === userId) return;
    userId = next;
    client.removeQueries({ type: "inactive" });
    // Queries on screen go back to loading and are fetched again, as the new reader.
    void client.resetQueries();
  });
  return client;
}
