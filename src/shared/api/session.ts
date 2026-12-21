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

/**
 * Tabs share the refresh cookie but not this module. Without a lock, two tabs opened together would
 * send the same single-use token, which the API reads as theft and answers by ending the session.
 */
function oneTabAtATime<T>(task: () => Promise<T>): Promise<T> {
  // Missing outside secure contexts (and in jsdom), whatever the DOM types say.
  const locks = navigator.locks as LockManager | undefined;
  return locks ? locks.request("wint:session-refresh", task) as Promise<T> : task();
}

/** False when the API refuses the cookie; throws when it could not answer. */
async function exchangeCookie(): Promise<boolean> {
  const response = await fetch(REFRESH_URL, { method: "POST", credentials: "same-origin", headers: csrfHeaders() });
  if (response.status === 401 || response.status === 403) {
    sessionStore.signOut();
    return false;
  }
  if (!response.ok) {
    throw new Error(`Refresh failed with status ${response.status}`);
  }
  sessionStore.signIn((await response.json()) as TokenResponse);
  return true;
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
   * request: the API rotates refresh tokens and treats a reused one as theft. Only the API
   * refusing the cookie ends the session; a failed connection or a restarting API does not.
   */
  refresh(): Promise<boolean> {
    refreshInFlight ??= oneTabAtATime(exchangeCookie)
      .catch(() => {
        // Nobody was signed in yet: show the app as a visitor sees it instead of waiting forever.
        if (session.status === "unknown") sessionStore.signOut();
        return false;
      })
      .finally(() => {
        refreshInFlight = null;
      });
    return refreshInFlight;
  },
};
