import { usePageTitle } from "../shared/lib/pageTitle";
import { FullBand } from "../shared/ui/FullBand";

/**
 * A page that failed to render or to load. The usual cause is a deploy: a tab left open asks for
 * page files that no longer exist, and reloading brings the new version.
 */
export function RouteErrorPage() {
  usePageTitle("Algo deu errado");
  return (
    <FullBand role="alert" title="Algo deu errado" text="Não conseguimos abrir esta página. Recarregar costuma resolver."
      actions={<button type="button" onClick={() => window.location.reload()}
        className="min-h-12 rounded-full bg-white px-6 font-semibold text-brand-900 hover:bg-brand-50">Recarregar</button>} />
  );
}
