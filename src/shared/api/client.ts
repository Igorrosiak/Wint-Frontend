import createClient from "openapi-fetch";
import type { paths } from "./schema.gen";
import { sessionStore } from "./session";

const AUTH_PATH = "/api/v1/auth/";

function withBearer(request: Request): Request {
  const token = sessionStore.getAccessToken();
  if (!token) {
    return request;
  }
  const authorized = new Request(request);
  authorized.headers.set("Authorization", `Bearer ${token}`);
  return authorized;
}

/** Adds the access token and, on a 401, refreshes the session once and retries. */
export async function authFetch(request: Request): Promise<Response> {
  const retry = request.clone();
  const response = await fetch(withBearer(request));
  const isAuthCall = new URL(request.url).pathname.startsWith(AUTH_PATH);
  if (response.status !== 401 || isAuthCall || !sessionStore.getAccessToken()) {
    return response;
  }
  const refreshed = await sessionStore.refresh();
  return refreshed ? fetch(withBearer(retry)) : response;
}

export const api = createClient<paths>({
  baseUrl: window.location.origin,
  fetch: authFetch,
  // The UI is in Portuguese, so API messages and the emails it sends follow the UI, not the browser.
  headers: { "Accept-Language": "pt-BR" },
});
