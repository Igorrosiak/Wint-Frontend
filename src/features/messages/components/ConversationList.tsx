import { NavLink } from "react-router";
import type { Conversation } from "../../../shared/api/types";
import { formatRelative } from "../../../shared/lib/format";
import { useInfiniteScroll } from "../../../shared/lib/useInfiniteScroll";
import { Avatar } from "../../../shared/ui/Avatar";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { useInbox } from "../api";

export function ConversationList({ me }: { me: string }) {
  const inbox = useInbox();
  const items = inbox.data?.pages.flatMap((page) => page.items) ?? [];
  const sentinel = useInfiniteScroll({
    hasMore: inbox.hasNextPage, loading: inbox.isFetchingNextPage, onLoadMore: () => void inbox.fetchNextPage(),
  });
  return (
    <nav aria-label="Conversas" className="h-full overflow-y-auto">
      <StatusMessage loading={inbox.isPending} error={inbox.error} empty={inbox.isSuccess && items.length === 0}
        emptyText="Nenhuma conversa ainda. Abra o perfil de alguém e clique em Mensagem." />
      <ul className="divide-y divide-gray-100">
        {items.map((conversation) => <Item key={conversation.id} conversation={conversation} me={me} />)}
      </ul>
      <div ref={sentinel} />
    </nav>
  );
}

function Item({ conversation, me }: { conversation: Conversation; me: string }) {
  const { other, lastMessage, unread } = conversation;
  const preview = lastMessage ? `${lastMessage.senderId === me ? "Você: " : ""}${lastMessage.body}` : "";
  return (
    <li>
      <NavLink to={`/messages/${conversation.id}`}
        className={({ isActive }) => `flex gap-3 p-3 hover:bg-gray-50 ${isActive ? "bg-brand-50" : ""}`}>
        <Avatar name={other.name} url={other.avatarUrl} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline justify-between gap-2">
            <span className={`truncate ${unread ? "font-bold" : "font-medium"}`}>{other.name}</span>
            {lastMessage && <time dateTime={lastMessage.createdAt} className="shrink-0 text-xs text-gray-400">{formatRelative(lastMessage.createdAt)}</time>}
          </p>
          <p className={`truncate text-sm ${unread ? "text-gray-900" : "text-gray-500"}`}>
            {preview}{unread && <span className="sr-only"> (não lida)</span>}
          </p>
        </div>
        {unread && <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-brand-700" />}
      </NavLink>
    </li>
  );
}
