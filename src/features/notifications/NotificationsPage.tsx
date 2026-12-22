import { useEffect } from "react";
import { FaAt, FaBell, FaComment, FaHeart, FaUserPlus } from "react-icons/fa";
import { Link } from "react-router";
import { useSession } from "../auth";
import { WhoToFollow } from "../network";
import { ProfileCompletenessCard } from "../profile";
import { Band, Columns, Overlap, PageTitle, Sheet } from "../../shared/ui/Page";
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

const icons = { POST_LIKED: FaHeart, POST_COMMENTED: FaComment, MENTIONED: FaAt, USER_FOLLOWED: FaUserPlus } as const;

export function NotificationsPage() {
  usePageTitle("Notificações");
  const session = useSession();
  const inbox = useInbox();
  const unread = useUnreadCount(true).data ?? 0;
  const markAllRead = useMarkAllRead();
  const items = itemsOf(inbox.data);
  const fresh = items.filter((notification) => !notification.read).length;
  const sentinel = useInfiniteScroll({
    hasMore: inbox.hasNextPage, loading: inbox.isFetchingNextPage, onLoadMore: () => void inbox.fetchNextPage(),
  });

  // Opening the inbox reads it, as in most networks; new items stay highlighted until reload.
  const { mutate, isPending } = markAllRead;
  useEffect(() => {
    if (inbox.isSuccess && unread > 0 && !isPending) mutate();
  }, [inbox.isSuccess, unread, isPending, mutate]);

  return (
    <main>
      <Band>
        <PageTitle subtitle={fresh > 0 ? `${fresh} ${fresh === 1 ? "nova" : "novas"} desde a sua última visita.` : undefined}>
          Notificações
        </PageTitle>
      </Band>
      <Overlap>
        <Columns hideAsideWhenNarrow aside={session.status === "authenticated" && <>
          <ProfileCompletenessCard user={session.user} />
          <WhoToFollow />
        </>}>
          <Sheet label="Suas notificações">
            <StatusMessage loading={inbox.isPending} error={inbox.error} empty={inbox.isSuccess && items.length === 0}
              emptyText="Nada por aqui ainda. Quando alguém curtir, comentar ou seguir você, aparece aqui." />
            <ul className="flex flex-col">
              {items.map((notification) => <NotificationItem key={notification.id} notification={notification} />)}
            </ul>
            <div ref={sentinel} />
            <LoadMoreButton query={inbox} />
          </Sheet>
        </Columns>
      </Overlap>
    </main>
  );
}

function NotificationItem({ notification }: { notification: Notification }) {
  const { action, href } = describe(notification);
  const Icon = icons[notification.type as keyof typeof icons] ?? FaBell;
  return (
    <li className="border-t border-gray-200 first:border-t-0">
      <Link to={href} className="-mx-3 my-1 flex gap-4 rounded-2xl px-3 py-3 hover:bg-gray-50">
        <span className="relative shrink-0">
          <Avatar name={notification.actor.name} url={notification.actor.avatarUrl} size="md" />
          <span aria-hidden="true" className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full border-2 border-white bg-brand-500 text-[0.5625rem] text-white">
            <Icon />
          </span>
        </span>
        <div className="min-w-0 flex-1 leading-snug">
          <p>
            <strong className="font-bold">{notification.actor.name}</strong> {action}
            {!notification.read && <span className="sr-only"> (nova)</span>}
          </p>
          {notification.excerpt && <p className="mt-0.5 truncate text-gray-600">“{notification.excerpt}”</p>}
        </div>
        <span className="flex shrink-0 items-start gap-2.5 pt-0.5">
          <RelativeTime value={notification.createdAt} className="text-sm text-gray-600" />
          {!notification.read && <span aria-hidden="true" className="mt-1.5 size-2 rounded-full bg-brand-500" />}
        </span>
      </Link>
    </li>
  );
}
