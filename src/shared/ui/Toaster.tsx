import { useSyncExternalStore } from "react";
import { toastStore } from "./toast";

const tones = { error: "bg-red-600", success: "bg-brand-900", info: "bg-brand-700" };

export function Toaster() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot);
  return (
    <div aria-live="polite" className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-2">
      {toasts.map((toast) => (
        <div key={toast.id} role="status" className={`rounded-2xl px-5 py-3 text-sm font-medium text-white shadow-lg ${tones[toast.tone]}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}
