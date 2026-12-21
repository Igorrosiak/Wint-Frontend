import { useState, type FormEvent } from "react";
import { errorMessage } from "../../shared/api/problem";
import { Button } from "../../shared/ui/Button";
import { Modal } from "../../shared/ui/Modal";
import { TextField } from "../../shared/ui/TextField";
import { useCloseAccount, type Closing } from "./api";

const copy: Record<Closing, { title: string; confirm: string; consequences: string[] }> = {
  deactivation: {
    title: "Desativar conta",
    confirm: "Desativar",
    consequences: [
      "Seu perfil, posts, comentários e conversas somem para todo mundo.",
      "Nada é apagado: para reativar, é só entrar de novo com seu e-mail e senha.",
      "Você sai de todos os dispositivos.",
    ],
  },
  deletion: {
    title: "Excluir conta",
    confirm: "Excluir minha conta",
    consequences: [
      "Sua conta some para todo mundo agora e é apagada de vez em 14 dias.",
      "Mudou de ideia? Entrar de novo dentro desse prazo cancela a exclusão.",
      "Depois disso, perfil, currículo, posts, comentários e artigos são apagados, e suas conversas também, inclusive para as outras pessoas.",
    ],
  },
};

type Props = { kind: Closing; onClose: () => void; onClosed: (notice: string) => void };

/** Mounted only while open, so the password never outlives the dialog. */
export function CloseAccountDialog({ kind, onClose, onClosed }: Props) {
  const close = useCloseAccount(kind, onClosed);
  const [password, setPassword] = useState("");
  const [understood, setUnderstood] = useState(false);
  const { title, confirm, consequences } = copy[kind];
  const ready = password !== "" && (kind === "deactivation" || understood);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ready && !close.isPending) close.mutate(password);
  };

  return (
    <Modal open title={title} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <ul className="list-disc space-y-1 pl-5 text-gray-700">
          {consequences.map((text) => <li key={text}>{text}</li>)}
        </ul>
        {kind === "deletion" && (
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={understood} onChange={(event) => setUnderstood(event.target.checked)} />
            Entendi que, depois de 14 dias, não dá para desfazer
          </label>
        )}
        <TextField label="Confirme sua senha" type="password" autoComplete="current-password" value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={close.error ? errorMessage(close.error) : undefined} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="danger" disabled={!ready || close.isPending}>
            {close.isPending ? "Aguarde..." : confirm}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
