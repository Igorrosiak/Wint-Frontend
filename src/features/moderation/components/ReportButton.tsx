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
        className={`rounded-full px-3 font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-900 ${className}`}>
        Denunciar
      </button>
      {open && <ReportDialog target={target} title={titles[target.kind]} open onClose={() => setOpen(false)} />}
    </>
  );
}

/** The same dialog, for a "Denunciar" that lives in a menu: the caller decides when it shows. */
export function ReportTargetDialog({ target, onClose }: { target: ReportTarget; onClose: () => void }) {
  return <ReportDialog target={target} title={titles[target.kind]} open onClose={onClose} />;
}
