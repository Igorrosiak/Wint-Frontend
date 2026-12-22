import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { messageSocket, useSocketEvent } from "../../../shared/api/socket";
import type { Conversation, Message } from "../../../shared/api/types";
import { Avatar } from "../../../shared/ui/Avatar";
import { StatusMessage } from "../../../shared/ui/StatusMessage";
import { useConversation, useHistory, useMarkRead, useSendMessage } from "../api";
import { Composer } from "./Composer";
import { itemsOf } from "../../../shared/api/paging";
import { RelativeTime } from "../../../shared/ui/RelativeTime";

const TYPING_SHOWN_MS = 4_000;

/** UUIDv7 ids sort by time, also as text. */
const notBefore = (id: string, other: string) => id >= other;

export function Thread({ conversationId, me }: { conversationId: string; me: string }) {
  const conversation = useConversation(conversationId);
  const history = useHistory(conversationId);
  const send = useSendMessage(conversationId);
  const typing = useTyping(conversationId);
  const messages = itemsOf(history.data).toReversed();
  useReadLatest(conversationId, me, messages.at(-1));
  const bottom = useRef<HTMLDivElement>(null);
  const latestId = messages.at(-1)?.id;

  useEffect(() => {
    bottom.current?.scrollIntoView?.({ block: "end" });
  }, [latestId, typing]);

  if (!conversation.data) {
    return <div className="p-6"><StatusMessage loading={conversation.isPending} error={conversation.error} /></div>;
  }
  const { other } = conversation.data;
  const lastMine = messages.findLast((message) => message.senderId === me);
  const seen = lastMine && seenBy(conversation.data, lastMine);

  return (
    <section aria-label={`Conversa com ${other.name}`} className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-6">
        <Link to="/messages" className="grid size-10 place-items-center rounded-full text-gray-600 hover:bg-gray-100 md:hidden" aria-label="Voltar às conversas">←</Link>
        <Avatar name={other.name} url={other.avatarUrl} />
        <div className="min-w-0 leading-tight">
          <Link to={`/profile/${other.username}`} className="font-bold hover:underline">{other.name}</Link>
          <p className="truncate text-sm text-gray-600">@{other.username}</p>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6">
        {history.hasNextPage && (
          <button type="button" onClick={() => void history.fetchNextPage()}
            className="mx-auto mb-3 block min-h-10 rounded-full px-4 text-sm font-semibold text-brand-500 hover:bg-brand-50">
            {history.isFetchingNextPage ? "Carregando..." : "Carregar anteriores"}
          </button>
        )}
        <StatusMessage loading={history.isPending} error={history.error} />
        <ol className="mt-auto flex flex-col gap-2.5" aria-label="Mensagens">
          {messages.map((message) => <Bubble key={message.id} message={message} mine={message.senderId === me} />)}
        </ol>
        {seen && <p className="mt-1 text-right text-xs text-gray-600">Visto</p>}
        {typing && <p className="mt-2 text-sm text-gray-600" aria-live="polite">{other.name} está digitando...</p>}
        <div ref={bottom} />
      </div>
      <Composer autoFocus onSend={(body) => send.mutateAsync(body)}
        onTyping={() => messageSocket.send({ type: "typing", conversationId })} />
    </section>
  );
}

function Bubble({ message, mine }: { message: Message; mine: boolean }) {
  return (
    <li className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[min(80%,560px)] rounded-[18px] px-4 py-2.5 leading-snug ${mine ? "rounded-br-md bg-brand-900 text-white" : "rounded-bl-md bg-gray-100 text-gray-900"}`}>
        <p className="break-words whitespace-pre-line">{message.body}</p>
        <RelativeTime value={message.createdAt} className={`mt-1 block text-right text-xs ${mine ? "text-soft" : "text-gray-600"}`} />
      </div>
    </li>
  );
}

function seenBy(conversation: Conversation, message: Message) {
  const read = conversation.otherLastReadMessageId;
  return Boolean(read && notBefore(read, message.id));
}

/** Marks the newest message read when it is someone else's, once per message. */
function useReadLatest(conversationId: string, me: string, latest: Message | undefined) {
  const { mutate } = useMarkRead(conversationId);
  const marked = useRef<string | null>(null);
  useEffect(() => {
    if (!latest || latest.senderId === me || marked.current === latest.id) return;
    marked.current = latest.id;
    mutate(latest.id);
  }, [latest, me, mutate]);
}

/** True for a few seconds after the other member types in this conversation. */
function useTyping(conversationId: string) {
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = () => {
    clearTimeout(timer.current);
    setTyping(false);
  };
  useSocketEvent("typing", (frame) => {
    if (frame.conversationId !== conversationId) return;
    clearTimeout(timer.current);
    setTyping(true);
    timer.current = setTimeout(() => setTyping(false), TYPING_SHOWN_MS);
  });
  useSocketEvent("message", ({ message }) => {
    if (message.conversationId === conversationId) stop();
  });
  useEffect(() => () => clearTimeout(timer.current), []);
  return typing;
}
