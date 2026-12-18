import { csrfHeaders } from "./csrf";
import type { TokenResponse, UserAccount } from "./types";

export type Session =
  | { status: "unknown" }
  | { status: "anonymous" }
  | { status: "authenticated"; user: UserAccount };

/**
 * In-memory session store. The access token never touches localStorage: after a reload the
 * session is restored through the HttpOnly refresh cookie.
 */
let accessToken: string | null = null;
let session: Session = { status: "unknown" };
let refreshInFlight: Promise<boolean> | null = null;
const listeners = new Set<() => void>();

const REFRESH_URL = "/api/v1/auth/refresh";

function publish(next: Session) {
  session = next;
  listeners.forEach((listener) => listener());
}

export const sessionStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => session,
  getAccessToken: () => accessToken,

  signIn(response: TokenResponse) {
    accessToken = response.accessToken;
    publish({ status: "authenticated", user: response.user });
  },

  updateUser(user: UserAccount) {
    if (session.status === "authenticated") {
      publish({ status: "authenticated", user });
    }
  },

  signOut() {
    accessToken = null;
    publish({ status: "anonymous" });
  },

  /**
   * Exchanges the refresh cookie for a new access token. Concurrent callers share one
   * request: the API rotates refresh tokens and treats a reused one as theft.
   */
  refresh(): Promise<boolean> {
    refreshInFlight ??= fetch(REFRESH_URL, { method: "POST", credentials: "same-origin", headers: csrfHeaders() })
      .then(async (response) => {
        if (!response.ok) {
          sessionStore.signOut();
          return false;
        }
        sessionStore.signIn((await response.json()) as TokenResponse);
        return true;
      })
      .catch(() => {
        sessionStore.signOut();
        return false;
      })
      .finally(() => {
        refreshInFlight = null;
      });
    return refreshInFlight;
  },
};
