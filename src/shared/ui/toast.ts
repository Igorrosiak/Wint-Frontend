export type Toast = { id: number; message: string; tone: "error" | "success" | "info" };

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const DURATION_MS = 4_000;

function publish(next: Toast[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

function show(message: string, tone: Toast["tone"]) {
  const toast = { id: nextId++, message, tone };
  publish([...toasts, toast]);
  setTimeout(() => toastStore.dismiss(toast.id), DURATION_MS);
}

/** Short-lived notifications, e.g. when an optimistic update has to be undone. */
export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => toasts,
  error: (message: string) => show(message, "error"),
  success: (message: string) => show(message, "success"),
  info: (message: string) => show(message, "info"),
  dismiss: (id: number) => publish(toasts.filter((toast) => toast.id !== id)),
};
