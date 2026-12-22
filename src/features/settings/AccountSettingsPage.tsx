import { useState } from "react";
import { FaPause, FaTrashAlt } from "react-icons/fa";
import { Link, Navigate } from "react-router";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Button } from "../../shared/ui/Button";
import { Sheet } from "../../shared/ui/Page";
import { SettingsFrame } from "../../shared/ui/SettingsFrame";
import { useSession } from "../auth";
import type { Closing } from "./api";
import { CloseAccountDialog } from "./CloseAccountDialog";
import { closingCopy } from "./closing";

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
    <SettingsFrame>
      <Sheet label="Conta">
        <h2 className="text-[1.375rem] font-extrabold tracking-tight">Conta</h2>
        <dl className="mt-4 flex flex-wrap gap-x-12 gap-y-4">
          <div><dt className="text-sm font-semibold text-gray-600">E-mail</dt><dd className="mt-0.5 text-lg">{session.user.email}</dd></div>
          <div><dt className="text-sm font-semibold text-gray-600">Username</dt><dd className="mt-0.5 text-lg">@{session.user.username}</dd></div>
        </dl>
        <p className="mt-5 border-t border-gray-200 pt-5 text-gray-600">
          Para mudar nome, foto e links, use “Editar perfil” no <Link to={`/profile/${session.user.username}`} className="font-semibold text-brand-500 underline">seu perfil</Link>.
          Quer parar de ver alguém? <Link to="/settings/blocked" className="font-semibold text-brand-500 underline">Pessoas bloqueadas</Link>.
        </p>
      </Sheet>
      <section aria-labelledby="close-account" className="mt-4">
        <h2 id="close-account" className="px-5 text-[1.375rem] font-extrabold tracking-tight sm:px-8">Encerrar a conta</h2>
        <p className="mt-1 mb-5 px-5 text-gray-600 sm:px-8">Duas saídas, com o que acontece em cada uma. As duas pedem sua senha.</p>
        <div className="flex flex-wrap gap-5">
          <Choice kind="deactivation" lead="Uma pausa: ninguém vê você na Wint até entrar de novo. Nada é apagado." onChoose={setClosing} />
          <Choice kind="deletion" lead="Apaga a conta e tudo o que é seu. Você tem 14 dias para mudar de ideia." onChoose={setClosing} />
        </div>
      </section>
      {closing && <CloseAccountDialog kind={closing} onClose={() => setClosing(undefined)} onClosed={setNotice} />}
    </SettingsFrame>
  );
}

function Choice({ kind, lead, onChoose }: { kind: Closing; lead: string; onChoose: (kind: Closing) => void }) {
  const { title, consequences } = closingCopy[kind];
  const deletion = kind === "deletion";
  const Icon = deletion ? FaTrashAlt : FaPause;
  return (
    <article aria-labelledby={`${kind}-title`} className="flex flex-[1_1_320px] flex-col gap-4 rounded-[20px] bg-white px-6 py-7 sm:px-8">
      <span aria-hidden="true" className={`grid size-11 place-items-center rounded-full ${deletion ? "bg-red-50 text-red-700" : "bg-brand-50 text-brand-500"}`}>
        <Icon />
      </span>
      <h3 id={`${kind}-title`} className="text-xl font-extrabold">{title}</h3>
      <p className="font-medium">{lead}</p>
      <ul className="flex flex-1 list-disc flex-col gap-2 pl-5 text-gray-700">
        {consequences.map((text) => <li key={text}>{text}</li>)}
      </ul>
      <Button variant={deletion ? "danger" : "secondary"} className="self-start" onClick={() => onChoose(kind)}>{title}</Button>
    </article>
  );
}
