import { useId, useRef, useState, type KeyboardEvent, type TextareaHTMLAttributes } from "react";
import { flushSync } from "react-dom";
import type { UserSummary } from "../../../shared/api/types";
import { useDebouncedValue } from "../../../shared/lib/useDebouncedValue";
import { Avatar } from "../../../shared/ui/Avatar";
import { MIN_QUERY_LENGTH, useUserSearch } from "../api";
import { activeMention, completeMention } from "../mentionQuery";

type MentionTextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
};

/**
 * A textarea that suggests people while an @mention is typed: arrows move through them, Enter or
 * Tab picks one, Esc closes the list. Every other key, Ctrl/⌘ + Enter included, reaches onKeyDown.
 */
export function MentionTextarea({ value, onValueChange, onKeyDown, ...props }: MentionTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [caret, setCaret] = useState(0);
  const [active, setActive] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const listId = useId();
  const mention = activeMention(value, caret);
  const query = useDebouncedValue(mention?.query ?? "", 200);
  const results = useUserSearch(query);
  const people = mention && !dismissed && mention.query.length >= MIN_QUERY_LENGTH ? (results.data ?? []) : [];
  const open = people.length > 0;

  const pick = (person: Pick<UserSummary, "username">) => {
    if (!mention) return;
    const completed = completeMention(value, caret, mention, person.username);
    // Render now, so the caret moves before the next key. Moved in a later frame, it would jump
    // back over whatever was typed in between.
    flushSync(() => {
      onValueChange(completed.text);
      setCaret(completed.caret);
    });
    ref.current?.setSelectionRange(completed.caret, completed.caret);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (open && handleListKey(event.key, people.length, setActive, setDismissed)) {
      event.preventDefault();
      const person = people[active];
      if ((event.key === "Enter" || event.key === "Tab") && person) pick(person);
      return;
    }
    onKeyDown?.(event);
  };

  return (
    <div className="relative">
      {/* A multi-line editor stays a textbox (combobox would hide that it is one); the list is tied to it all the same. */}
      <textarea ref={ref} {...props} value={value} aria-autocomplete="list"
        aria-controls={open ? listId : undefined} aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onKeyDown={handleKeyDown} onBlur={() => setDismissed(true)}
        onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
        onChange={(event) => {
          onValueChange(event.target.value);
          setCaret(event.target.selectionStart);
          setActive(0);
          setDismissed(false);
        }} />
      {open && (
        <ul id={listId} role="listbox" aria-label="Mencionar pessoa"
          className="absolute top-full left-0 z-30 mt-1 w-72 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-lg">
          {people.map((person, index) => (
            <li key={person.id} id={`${listId}-${index}`} role="option" aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()} onClick={() => pick(person)}
              onMouseEnter={() => setActive(index)}
              className={`flex cursor-pointer items-center gap-3 px-3 py-2 ${index === active ? "bg-brand-50" : ""}`}>
              <Avatar name={person.name} url={person.avatarUrl} size="sm" />
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-medium">{person.name}</span>
                <span className="block truncate text-xs text-gray-500">@{person.username}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Moves or closes the suggestion list; true when the key was meant for the list. */
function handleListKey(key: string, size: number, setActive: (update: (index: number) => number) => void,
  setDismissed: (dismissed: boolean) => void): boolean {
  const moves: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
  const move = moves[key];
  if (move !== undefined) {
    setActive((index) => (index + move + size) % size);
    return true;
  }
  if (key === "Escape") {
    setDismissed(true);
    return true;
  }
  return key === "Enter" || key === "Tab";
}
