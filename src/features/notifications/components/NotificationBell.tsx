import { useQueryClient } from "@tanstack/react-query";
import { FaBell } from "react-icons/fa";
import { badgeClass, navItemClass } from "../../../shared/ui/styles";
import { NavLink, useLocation } from "react-router";
import { useLiveEvent } from "../../../shared/api/live";
import { formatCount } from "../../../shared/lib/format";
import { useUnreadInTitle } from "../../../shared/lib/pageTitle";
import { toastStore } from "../../../shared/ui/toast";
import { liveCache, useUnreadCount } from "../api";
import { describe } from "../describe";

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

  useUnreadInTitle(unread);

  const label = unread > 0 ? `Notificações, ${unread} ${unread === 1 ? "não lida" : "não lidas"}` : "Notificações";
  return (
    <NavLink to="/notifications" aria-label={label} title="Notificações"
      className={({ isActive }) => navItemClass(isActive)}>
      <FaBell aria-hidden="true" className="text-lg md:hidden" />
      <span aria-hidden="true" className="max-md:hidden">Notificações</span>
      {unread > 0 && (
        <span aria-hidden="true" className={`${badgeClass} max-md:absolute max-md:-top-0.5 max-md:-right-1`}>
          {unread > 99 ? "99+" : formatCount(unread)}
        </span>
      )}
    </NavLink>
  );
}
