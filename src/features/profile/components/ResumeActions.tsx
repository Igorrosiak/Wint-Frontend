import { FaLink } from "react-icons/fa";
import { buttonClass } from "../../../shared/ui/styles";
import { toastStore } from "../../../shared/ui/toast";

/** The public link and the PDF are served by the API: the link renders without the app, for link previews. */
const publicProfileUrl = (username: string) => `${window.location.origin}/u/${encodeURIComponent(username)}`;
const resumePdfUrl = (username: string) => `/api/v1/users/${encodeURIComponent(username)}/resume.pdf`;

export function ResumeActions({ username, isOwner }: { username: string; isOwner: boolean }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(publicProfileUrl(username));
      toastStore.success("Link copiado. Ele mostra uma prévia do perfil quando compartilhado.");
    } catch {
      toastStore.info(publicProfileUrl(username));
    }
  };
  return (
    <>
      <a href={resumePdfUrl(username)} download className={buttonClass("secondary")}>
        {isOwner ? "Baixar meu currículo" : "Baixar currículo"}
      </a>
      <button type="button" onClick={() => void copy()} aria-label="Copiar link público" title="Copiar link público"
        className="grid size-11 place-items-center rounded-full border border-gray-300 bg-white text-gray-800 hover:border-brand-300">
        <FaLink aria-hidden />
      </button>
    </>
  );
}
