import { FaFilePdf, FaLink } from "react-icons/fa";
import { toastStore } from "../../../shared/ui/toast";

/** The public link and the PDF are served by the API: the link renders without the app, for link previews. */
const publicProfileUrl = (username: string) => `${window.location.origin}/u/${encodeURIComponent(username)}`;
const resumePdfUrl = (username: string) => `/api/v1/users/${encodeURIComponent(username)}/resume.pdf`;

const actionClass = "inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50";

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
      <a href={resumePdfUrl(username)} download className={actionClass}>
        <FaFilePdf aria-hidden className="text-red-600" /> {isOwner ? "Baixar meu currículo" : "Baixar currículo"}
      </a>
      <button type="button" onClick={() => void copy()} className={actionClass}>
        <FaLink aria-hidden /> Copiar link público
      </button>
    </>
  );
}
