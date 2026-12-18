const CSRF_COOKIE = "XSRF-TOKEN";
const CSRF_HEADER = "X-XSRF-TOKEN";

/**
 * Double-submit CSRF token for the requests authenticated by the refresh cookie (refresh and
 * logout). The API issues the readable XSRF-TOKEN cookie next to the HttpOnly refresh cookie; a
 * cross-site page cannot read it, so it cannot forge this header.
 */
export function csrfHeaders(): Record<string, string> {
  const token = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${CSRF_COOKIE}=`))
    ?.slice(CSRF_COOKIE.length + 1);
  return token ? { [CSRF_HEADER]: decodeURIComponent(token) } : {};
}
