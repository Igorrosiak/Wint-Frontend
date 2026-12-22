import { FaEnvelope } from "react-icons/fa";
import { Link } from "react-router";
import { buttonClass } from "../../../shared/ui/styles";

/** "Mensagem" on someone's profile: opens your conversation with them, or a new one. */
export function MessageButton({ username }: { username: string }) {
  return (
    <Link to={`/messages/new/${username}`}
      className={buttonClass("secondary")}>
      <FaEnvelope aria-hidden="true" /> Mensagem
    </Link>
  );
}
