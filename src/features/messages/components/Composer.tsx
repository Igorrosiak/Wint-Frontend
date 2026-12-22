import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { errorMessage } from "../../../shared/api/problem";
import { Button } from "../../../shared/ui/Button";

const MAX_LENGTH = 2000;
const TYPING_EVERY_MS = 2_000;

type ComposerProps = {
  onSend: (body: string) => Promise<unknown>;
  onTyping?: () => void;
  autoFocus?: boolean;
};

/** Enter sends, Shift+Enter breaks the line. The text stays if sending fails. */
export function Composer({ onSend, onTyping, autoFocus = false }: ComposerProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastTyping = useRef(0);

  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    try {
      await onSend(body);
      setText("");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  };

  const onChange = (value: string) => {
    setText(value);
    const now = Date.now();
    if (onTyping && value.trim() && now - lastTyping.current > TYPING_EVERY_MS) {
      lastTyping.current = now;
      onTyping();
    }
  };

  return (
    <form onSubmit={(event) => void send(event)} className="px-4 pt-2 pb-4 sm:px-6 sm:pb-5">
      {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
      <div className="flex items-end gap-2">
        <label htmlFor="message-body" className="sr-only">Mensagem</label>
        <textarea id="message-body" value={text} rows={1} maxLength={MAX_LENGTH} autoFocus={autoFocus}
          placeholder="Escreva uma mensagem" onChange={(event) => onChange(event.target.value)} onKeyDown={onKeyDown}
          className="min-h-12 flex-1 resize-none rounded-3xl border border-gray-300 px-5 py-3 placeholder:text-gray-500 focus:border-brand-500 focus:outline-none" />
        <Button type="submit" variant="accent" disabled={!text.trim() || sending} className="min-h-12">{sending ? "Enviando..." : "Enviar"}</Button>
      </div>
    </form>
  );
}
