/**
 * Only same-origin paths and https URLs reach an <img>: a photo URL is data from the API, and a
 * javascript: or data: URL must never be rendered, whatever the server sends.
 */
export function safeImageSrc(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  return url.startsWith("https://") ? url : null;
}
