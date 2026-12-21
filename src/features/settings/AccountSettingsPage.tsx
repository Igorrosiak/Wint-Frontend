import { useState } from "react";
import { Link, Navigate } from "react-router";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Button } from "../../shared/ui/Button";
import { useSession } from "../auth";
import type { Closing } from "./api";
import { CloseAccountDialog } from "./CloseAccountDialog";

/** Guards itself instead of using RequireAuth: closing the account leads to sign-in with a notice. */
export function AccountSettingsPage() {
  usePageTitle("Configurações da conta");
  const session = useSession();
  const [closing, setClosing] = useState<Closing>();
  const [notice, setNotice] = useState<string>();
  if (notice) return <Navigate to="/login" replace state={{ notice }} />;
  if (session.status === "anonymous") return <Navigate to="/login" replace state={{ from: "/settings/account" }} />;
  if (session.status !== "authenticated") return null;

  return (
    <main className="mx-auto w-[94%] max-w-2xl py-8">
      <h1 className="text-2xl font-bold">Configurações da conta</h1>
      <p className="mt-1 text-gray-600">{session.user.email}</p>

      <section aria-labelledby="privacy" className="mt-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 id="privacy" className="text-lg font-semibold">Privacidade</h2>
        <Link to="/settings/blocked" className="mt-2 inline-block text-brand-700 hover:underline">Pessoas bloqueadas</Link>
      </section>

      <section aria-labelledby="deactivate" className="mt-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 id="deactivate" className="text-lg font-semibold">Desativar conta</h2>
        <p className="mt-1 mb-4 text-gray-600">Uma pausa: ninguém vê você na Wint até entrar de novo. Nada é apagado.</p>
        <Button variant="secondary" onClick={() => setClosing("deactivation")}>Desativar conta</Button>
      </section>

      <section aria-labelledby="delete" className="mt-4 rounded-xl border border-red-200 bg-white p-5 shadow-sm">
        <h2 id="delete" className="text-lg font-semibold text-red-700">Excluir conta</h2>
        <p className="mt-1 mb-4 text-gray-600">Apaga a conta e tudo o que é seu. Você tem 14 dias para mudar de ideia.</p>
        <Button variant="danger" onClick={() => setClosing("deletion")}>Excluir conta</Button>
      </section>

      {closing && <CloseAccountDialog kind={closing} onClose={() => setClosing(undefined)} onClosed={setNotice} />}
    </main>
  );
}
