import { useSyncExternalStore } from "react";
import { sessionStore, type Session } from "../../shared/api/session";

export function useSession(): Session {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot);
}
