import { useEffect, type ReactNode } from "react";
import { sessionStore } from "../../shared/api/session";
import { Logo } from "../../shared/ui/Logo";
import { useSession } from "./useSession";

/** Restores the session from the refresh cookie before rendering the app. */
export function SessionGate({ children }: { children: ReactNode }) {
  const session = useSession();

  useEffect(() => {
    if (sessionStore.getSnapshot().status === "unknown") {
      void sessionStore.refresh();
    }
  }, []);

  if (session.status === "unknown") {
    return (
      <div className="grid h-screen place-items-center bg-brand-900" aria-busy="true">
        <Logo light className="h-16 animate-pulse" />
      </div>
    );
  }
  return children;
}
