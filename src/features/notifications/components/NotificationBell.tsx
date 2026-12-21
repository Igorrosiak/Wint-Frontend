import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { FaBell } from "react-icons/fa";
import { NavLink, useLocation } from "react-router";
import { useLiveEvent } from "../../../shared/api/live";
import { formatCount } from "../../../shared/lib/format";
import { toastStore } from "../../../shared/ui/toast";
import { liveCache, useUnreadCount } from "../api";
import { describe } from "../describe";

const TITLE = "Wint";

/**
 * Header bell with the unread badge, kept current by live events. Also mirrors the count in the
 * tab title, and announces new notifications unless the inbox is already open.
 */
export function NotificationBell() {
  const client = useQueryClient();
  const unread = useUnreadCount(true).data ?? 0;
  const onInbox = useLocation().pathname === "/notifications";

  useLiveEvent("notification", ({ notification, unreadCount }) => {
    liveCache.received(client, notification, unreadCount);
    if (!onInbox) toastStore.info(`${notification.actor.name} ${describe(notification).action}`);
  });
  useLiveEvent("read", () => liveCache.read(client));
  useLiveEvent("ready", () => liveCache.reconnected(client));

  useEffect(() => {
    document.title = unread > 0 ? `(${unread}) ${TITLE}` : TITLE;
  }, [unread]);

  const label = unread > 0 ? `Notificações, ${unread} ${unread === 1 ? "não lida" : "não lidas"}` : "Notificações";
  return (
    <NavLink to="/notifications" aria-label={label} title="Notificações"
      className={({ isActive }) => `relative rounded-lg p-2 ${isActive ? "text-brand-700" : "text-gray-600 hover:text-gray-900"}`}>
      <FaBell aria-hidden="true" className="text-lg" />
      {unread > 0 && (
        <span aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 min-w-5 rounded-full bg-rose-600 px-1 text-center text-xs leading-5 font-semibold text-white">
          {unread > 99 ? "99+" : formatCount(unread)}
        </span>
      )}
    </NavLink>
  );
}
