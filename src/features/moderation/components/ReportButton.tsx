import { useState } from "react";
import type { ReportTarget } from "../api";
import { ReportDialog } from "./ReportDialog";

const titles = { post: "Denunciar post", comment: "Denunciar comentário", user: "Denunciar perfil" } as const;

/** A quiet text button; the dialog only mounts once opened. */
export function ReportButton({ target, className = "" }: { target: ReportTarget; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={titles[target.kind]}
        className={`rounded px-2 py-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 ${className}`}>
        Denunciar
      </button>
      {open && <ReportDialog target={target} title={titles[target.kind]} open onClose={() => setOpen(false)} />}
    </>
  );
}
