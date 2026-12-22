import { useQueryClient } from "@tanstack/react-query";
import { FaEnvelope } from "react-icons/fa";
import { badgeClass, navItemClass } from "../../../shared/ui/styles";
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
      className={({ isActive }) => navItemClass(isActive)}>
      <FaEnvelope aria-hidden="true" className="text-lg md:hidden" />
      <span aria-hidden="true" className="max-md:hidden">Mensagens</span>
      {unread > 0 && (
        <span aria-hidden="true" className={`${badgeClass} max-md:absolute max-md:-top-0.5 max-md:-right-1`}>
          {unread > 99 ? "99+" : formatCount(unread)}
        </span>
      )}
    </NavLink>
  );
}
