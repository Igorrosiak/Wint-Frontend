import { NavLink } from "react-router";
import type { Conversation } from "../../../shared/api/types";
import { useInfiniteScroll } from "../../../shared/lib/useInfiniteScroll";
import { Avatar } from "../../../shared/ui/Avatar";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { useInbox } from "../api";
import { itemsOf } from "../../../shared/api/paging";
import { RelativeTime } from "../../../shared/ui/RelativeTime";

export function ConversationList({ me }: { me: string }) {
  const inbox = useInbox();
  const items = itemsOf(inbox.data);
  const sentinel = useInfiniteScroll({
    hasMore: inbox.hasNextPage, loading: inbox.isFetchingNextPage, onLoadMore: () => void inbox.fetchNextPage(),
  });
  return (
    <nav aria-label="Conversas" className="h-full overflow-y-auto p-3">
      <StatusMessage loading={inbox.isPending} error={inbox.error} empty={inbox.isSuccess && items.length === 0}
        emptyText="Nenhuma conversa ainda. Abra o perfil de alguém e clique em Mensagem." />
      <ul className="flex flex-col gap-1">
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
        className={({ isActive }) => `flex gap-3 rounded-2xl p-3 ${isActive ? "bg-brand-50" : "hover:bg-gray-50"}`}>
        <Avatar name={other.name} url={other.avatarUrl} />
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline justify-between gap-2">
            <span className={`truncate ${unread ? "font-extrabold" : "font-semibold"}`}>{other.name}</span>
            {lastMessage && <RelativeTime value={lastMessage.createdAt} className="shrink-0 text-xs text-gray-600" />}
          </p>
          <p className={`truncate text-sm ${unread ? "text-gray-900" : "text-gray-600"}`}>
            {preview}{unread && <span className="sr-only"> (não lida)</span>}
          </p>
        </div>
        {unread && <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-brand-500" />}
      </NavLink>
    </li>
  );
}
