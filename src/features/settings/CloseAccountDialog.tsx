import { useState, type FormEvent } from "react";
import { errorMessage } from "../../shared/api/problem";
import { Button } from "../../shared/ui/Button";
import { Modal } from "../../shared/ui/Modal";
import { TextField } from "../../shared/ui/TextField";
import { useCloseAccount, type Closing } from "./api";
import { closingCopy } from "./closing";


type Props = { kind: Closing; onClose: () => void; onClosed: (notice: string) => void };

/** Mounted only while open, so the password never outlives the dialog. */
export function CloseAccountDialog({ kind, onClose, onClosed }: Props) {
  const close = useCloseAccount(kind, onClosed);
  const [password, setPassword] = useState("");
  const [understood, setUnderstood] = useState(false);
  const { title, confirm, consequences } = closingCopy[kind];
  const ready = password !== "" && (kind === "deactivation" || understood);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ready && !close.isPending) close.mutate(password);
  };

  return (
    <Modal open title={title} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <ul className="list-disc space-y-1.5 pl-5 text-gray-700">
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
