import { useState, type FormEvent, type KeyboardEvent } from "react";
import { errorMessage } from "../../../shared/api/problem";
import { Button } from "../../../shared/ui/Button";
import { MentionTextarea } from "../../search";

export const MAX_POST_LENGTH = 3000;

type PostEditorProps = {
  initial?: string;
  label: string;
  placeholder?: string;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  onSubmit: (content: string) => Promise<unknown>;
  onCancel?: () => void;
};

/** Text box for writing or editing a post: @mention suggestions, live character count, Ctrl/⌘ + Enter to send. */
export function PostEditor({ initial = "", label, placeholder, submitLabel, pending, error, onSubmit, onCancel }: PostEditorProps) {
  const [content, setContent] = useState(initial);
  const remaining = MAX_POST_LENGTH - content.length;
  const canSubmit = content.trim().length > 0 && remaining >= 0 && !pending;

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!canSubmit) {
      return;
    }
    try {
      await onSubmit(content.trim());
      setContent("");
    } catch {
      // Keep the text so nothing is lost; the error is shown through the `error` prop.
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      void submit();
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-1 flex-col gap-2">
      <MentionTextarea
        aria-label={label}
        value={content}
        placeholder={placeholder}
        onValueChange={setContent}
        onKeyDown={onKeyDown}
        rows={Math.min(8, Math.max(2, content.split("\n").length))}
        className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500"
      />
      {error ? <p role="alert" className="text-sm text-red-500">{errorMessage(error)}</p> : null}
      <div className="flex items-center justify-end gap-3">
        <span className={`text-xs tabular-nums ${remaining < 0 ? "text-red-500" : "text-gray-400"}`} aria-live="polite">
          {remaining < 200 ? `${remaining} caracteres restantes` : ""}
        </span>
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancelar</Button>}
        <Button type="submit" disabled={!canSubmit}>{pending ? "Enviando..." : submitLabel}</Button>
      </div>
    </form>
  );
}
