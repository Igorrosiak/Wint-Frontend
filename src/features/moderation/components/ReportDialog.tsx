import { useState, type FormEvent } from "react";
import type { ReportReason } from "../../../shared/api/types";
import { Button } from "../../../shared/ui/Button";
import { Modal } from "../../../shared/ui/Modal";
import { errorMessage } from "../../../shared/api/problem";
import { reasons, useReport, type ReportTarget } from "../api";

type Props = { target: ReportTarget; title: string; open: boolean; onClose: () => void };

export function ReportDialog({ target, title, open, onClose }: Props) {
  const report = useReport(target);
  const [reason, setReason] = useState<ReportReason>();
  const [details, setDetails] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!reason) return;
    await report.mutateAsync({ reason, details: details.trim() || null });
    onClose();
  };

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-gray-600">Qual é o problema? Quem você denuncia não fica sabendo.</legend>
          {reasons.map((item) => (
            <label key={item.value} className="flex items-center gap-2">
              <input type="radio" name="reason" value={item.value} checked={reason === item.value}
                onChange={() => setReason(item.value)} />
              {item.label}
            </label>
          ))}
        </fieldset>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-600">Detalhes (opcional)</span>
          <textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1000} rows={3}
            className="rounded-xl border border-gray-300 p-3" />
        </label>
        {report.error && <p role="alert" className="text-red-700">{errorMessage(report.error)}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="danger" disabled={!reason} loading={report.isPending}>Denunciar</Button>
        </div>
      </form>
    </Modal>
  );
}
