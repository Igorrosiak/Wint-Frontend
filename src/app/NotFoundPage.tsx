import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <main className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <h1 className="text-6xl font-bold text-brand-700">404</h1>
        <p className="mt-3 text-lg text-gray-600">Esta página não existe.</p>
        <Link to="/" className="mt-6 inline-block font-semibold text-brand-700">Voltar ao início</Link>
      </div>
    </main>
  );
}
