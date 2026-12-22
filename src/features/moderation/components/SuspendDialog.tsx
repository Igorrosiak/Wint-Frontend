import { useState, type FormEvent } from "react";
import type { Report } from "../../../shared/api/types";
import { errorMessage } from "../../../shared/api/problem";
import { Button } from "../../../shared/ui/Button";
import { Modal } from "../../../shared/ui/Modal";
import { useDecide } from "../api";

const lengths = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "", label: "Até um moderador reverter" },
];

/** Suspends whoever is behind a report; the reported post or comment is removed too. */
export function SuspendDialog({ report, username, onClose }: { report: Report; username: string; onClose: () => void }) {
  const decide = useDecide();
  const [days, setDays] = useState("7");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    decide.mutate({ id: report.id, verdict: "SUSPEND", suspensionDays: days ? Number(days) : null }, { onSuccess: onClose });
  };

  return (
    <Modal open title={`Suspender @${username}`} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-gray-600">
          A pessoa não consegue entrar, e o perfil e tudo o que publicou somem enquanto durar a suspensão.
          {report.targetType !== "USER" && " O conteúdo denunciado é removido de vez."}
        </p>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-medium">Por quanto tempo?</legend>
          {lengths.map((item) => (
            <label key={item.value} className="flex items-center gap-2">
              <input type="radio" name="length" value={item.value} checked={days === item.value}
                onChange={() => setDays(item.value)} />
              {item.label}
            </label>
          ))}
        </fieldset>
        {decide.error && <p role="alert" className="text-red-700">{errorMessage(decide.error)}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="danger" disabled={decide.isPending}>Suspender</Button>
        </div>
      </form>
    </Modal>
  );
}
