import { Link } from "react-router";
import { usePageTitle } from "../shared/lib/pageTitle";
import { FullBand } from "../shared/ui/FullBand";

export function NotFoundPage() {
  usePageTitle("Página não encontrada");
  return (
    <FullBand eyebrow="Erro 404" title="Esta página não existe." text="O link pode estar errado, ou o conteúdo foi removido."
      actions={<Link to="/" className="inline-flex min-h-12 items-center rounded-full bg-white px-6 font-semibold text-brand-900 hover:bg-brand-50">
        Voltar ao início
      </Link>} />
  );
}
