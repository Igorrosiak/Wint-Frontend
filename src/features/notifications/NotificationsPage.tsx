import { useEffect } from "react";
import { Link } from "react-router";
import type { Notification } from "../../shared/api/types";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { useInfiniteScroll } from "../../shared/lib/useInfiniteScroll";
import { Avatar } from "../../shared/ui/Avatar";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useInbox, useMarkAllRead, useUnreadCount } from "./api";
import { describe } from "./describe";
import { itemsOf } from "../../shared/api/paging";
import { RelativeTime } from "../../shared/ui/RelativeTime";
import { LoadMoreButton } from "../../shared/ui/LoadMoreButton";

export function NotificationsPage() {
  usePageTitle("Notificações");
  const inbox = useInbox();
  const unread = useUnreadCount(true).data ?? 0;
  const markAllRead = useMarkAllRead();
  const items = itemsOf(inbox.data);
  const sentinel = useInfiniteScroll({
    hasMore: inbox.hasNextPage, loading: inbox.isFetchingNextPage, onLoadMore: () => void inbox.fetchNextPage(),
  });

  // Opening the inbox reads it, as in most networks; new items stay highlighted until reload.
  const { mutate, isPending } = markAllRead;
  useEffect(() => {
    if (inbox.isSuccess && unread > 0 && !isPending) mutate();
  }, [inbox.isSuccess, unread, isPending, mutate]);

  return (
    <main className="mx-auto w-[94%] max-w-2xl py-6">
      <h1 className="mb-4 text-2xl font-bold">Notificações</h1>
      <StatusMessage loading={inbox.isPending} error={inbox.error} empty={inbox.isSuccess && items.length === 0}
        emptyText="Nada por aqui ainda. Quando alguém curtir, comentar ou seguir você, aparece aqui." />
      <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-100 bg-white">
        {items.map((notification) => <NotificationItem key={notification.id} notification={notification} />)}
      </ul>
      <div ref={sentinel} />
      <LoadMoreButton query={inbox} />
    </main>
  );
}

function NotificationItem({ notification }: { notification: Notification }) {
  const { action, href } = describe(notification);
  return (
    <li>
      <Link to={href} className={`flex gap-3 p-4 hover:bg-gray-50 ${notification.read ? "" : "bg-brand-50/60"}`}>
        <Avatar name={notification.actor.name} url={notification.actor.avatarUrl} />
        <div className="min-w-0 flex-1">
          <p>
            <strong>{notification.actor.name}</strong> {action}
            {!notification.read && <span className="sr-only"> (nova)</span>}
          </p>
          {notification.excerpt && <p className="truncate text-sm text-gray-500">“{notification.excerpt}”</p>}
          <RelativeTime value={notification.createdAt} className="text-xs text-gray-500" />
        </div>
        {!notification.read && <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-brand-700" />}
      </Link>
    </li>
  );
}
