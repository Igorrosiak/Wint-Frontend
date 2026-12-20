import { useQueryClient } from "@tanstack/react-query";
import { FaEnvelope } from "react-icons/fa";
import { NavLink, useLocation } from "react-router";
import { useSocketEvent } from "../../../shared/api/socket";
import { formatCount } from "../../../shared/lib/format";
import { toastStore } from "../../../shared/ui/toast";
import { messageCache, useUnreadConversations } from "../api";

/**
 * Header link to the inbox with the unread badge. It also keeps the message cache current from
 * the socket, wherever the user is, and announces a message unless the inbox is open.
 */
export function MessagesLink({ me }: { me: string }) {
  const client = useQueryClient();
  const unread = useUnreadConversations(true).data ?? 0;
  const onInbox = useLocation().pathname.startsWith("/messages");

  useSocketEvent("message", ({ message }) => {
    messageCache.received(client, message);
    if (message.senderId !== me && !onInbox) toastStore.info("Você recebeu uma nova mensagem");
  });
  useSocketEvent("read", (frame) => messageCache.read(client, frame, me));
  useSocketEvent("ready", () => messageCache.reconnected(client));

  const label = unread > 0 ? `Mensagens, ${unread} ${unread === 1 ? "conversa não lida" : "conversas não lidas"}` : "Mensagens";
  return (
    <NavLink to="/messages" aria-label={label} title="Mensagens"
      className={({ isActive }) => `relative rounded-lg p-2 ${isActive ? "text-brand-700" : "text-gray-600 hover:text-gray-900"}`}>
      <FaEnvelope aria-hidden="true" className="text-lg" />
      {unread > 0 && (
        <span aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 min-w-5 rounded-full bg-rose-600 px-1 text-center text-xs leading-5 font-semibold text-white">
          {unread > 99 ? "99+" : formatCount(unread)}
        </span>
      )}
    </NavLink>
  );
}
