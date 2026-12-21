import { useEffect } from "react";

const APP = "Wint";
let page: string | undefined;
let unread = 0;

function render() {
  document.title = `${unread > 0 ? `(${unread}) ` : ""}${page ? `${page} · ` : ""}${APP}`;
}

/** Names the page in the tab, the history and to screen readers. Undefined while its data loads. */
export function usePageTitle(title: string | undefined) {
  useEffect(() => {
    page = title;
    render();
    return () => {
      page = undefined;
      render();
    };
  }, [title]);
}

/** "(3) Feed · Wint": what is unread, in front of whatever page is open. */
export function useUnreadInTitle(count: number) {
  useEffect(() => {
    unread = count;
    render();
    return () => {
      unread = 0;
      render();
    };
  }, [count]);
}
