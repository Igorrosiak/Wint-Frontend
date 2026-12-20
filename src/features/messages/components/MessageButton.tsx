import { FaEnvelope } from "react-icons/fa";
import { Link } from "react-router";

/** "Mensagem" on someone's profile: opens your conversation with them, or a new one. */
export function MessageButton({ username }: { username: string }) {
  return (
    <Link to={`/messages/new/${username}`}
      className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-800 hover:bg-gray-50">
      <FaEnvelope aria-hidden="true" /> Mensagem
    </Link>
  );
}
