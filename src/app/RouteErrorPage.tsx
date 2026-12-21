import { Button } from "../shared/ui/Button";
import { usePageTitle } from "../shared/lib/pageTitle";

/**
 * A page that failed to render or to load. The usual cause is a deploy: a tab left open asks for
 * page files that no longer exist, and reloading brings the new version.
 */
export function RouteErrorPage() {
  usePageTitle("Algo deu errado");
  return (
    <main role="alert" className="grid min-h-[60vh] place-items-center px-6 text-center">
      <div>
        <h1 className="text-3xl font-bold text-brand-700">Algo deu errado</h1>
        <p className="mt-3 mb-6 text-lg text-gray-600">Não conseguimos abrir esta página. Recarregar costuma resolver.</p>
        <Button onClick={() => window.location.reload()}>Recarregar</Button>
      </div>
    </main>
  );
}
