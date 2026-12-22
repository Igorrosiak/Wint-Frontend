import { useId, useState, type KeyboardEvent } from "react";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router";
import { useDebouncedValue } from "../../../shared/lib/useDebouncedValue";
import { Avatar } from "../../../shared/ui/Avatar";
import { MIN_QUERY_LENGTH, useUserSearch } from "../api";

/** People search as a combobox: arrows move through the results, Enter opens the profile, Esc closes. */
export function UserSearch() {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const query = useDebouncedValue(text, 250);
  const results = useUserSearch(query);
  const navigate = useNavigate();
  const listId = useId();
  const people = text.trim().length >= MIN_QUERY_LENGTH ? (results.data ?? []) : [];
  const visible = open && people.length > 0;

  const go = (username: string) => {
    setOpen(false);
    setText("");
    void navigate(`/profile/${username}`);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const moves: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
    if (event.key in moves && people.length > 0) {
      event.preventDefault();
      setActive((index) => (index + (moves[event.key] ?? 0) + people.length) % people.length);
    } else if (event.key === "Enter" && visible) {
      event.preventDefault();
      const person = people[active];
      if (person) go(person.username);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative w-full">
      <FaSearch aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soft" />
      <input type="search" role="combobox" aria-label="Buscar pessoas" placeholder="Buscar pessoas"
        aria-expanded={visible} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={visible ? `${listId}-${active}` : undefined}
        value={text} onKeyDown={onKeyDown} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onChange={(event) => { setText(event.target.value); setActive(0); setOpen(true); }}
        className="h-11 w-full rounded-full border border-white/15 bg-white/10 pr-4 pl-10 text-sm text-white outline-none placeholder:text-soft focus:border-lilac focus:bg-white/15" />
      {visible && (
        <ul id={listId} role="listbox" aria-label="Pessoas encontradas"
          className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-gray-200 bg-white p-1.5 text-gray-900 shadow-lg">
          {people.map((person, index) => (
            <li key={person.id} id={`${listId}-${index}`} role="option" aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()} onClick={() => go(person.username)}
              onMouseEnter={() => setActive(index)}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 ${index === active ? "bg-brand-50" : ""}`}>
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
