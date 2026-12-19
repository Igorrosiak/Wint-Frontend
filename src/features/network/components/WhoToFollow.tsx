import { useState } from "react";
import { Link } from "react-router";
import type { UserSummary } from "../../../shared/api/types";
import { Avatar } from "../../../shared/ui/Avatar";
import { useFollow, useSuggestions } from "../api";

/** Suggestions ranked by the API: people followed by the people you follow come first. */
export function WhoToFollow() {
  const suggestions = useSuggestions();
  const people = suggestions.data ?? [];
  if (people.length === 0) {
    return null;
  }
  return (
    <section aria-labelledby="who-to-follow" className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <h2 id="who-to-follow" className="mb-3 font-semibold">Quem seguir</h2>
      <ul className="flex flex-col gap-3">
        {people.map((person) => <Suggestion key={person.id} person={person} />)}
      </ul>
    </section>
  );
}

function Suggestion({ person }: { person: UserSummary }) {
  const follow = useFollow(person.id);
  const [followed, setFollowed] = useState(false);
  const toggle = () => {
    setFollowed(!followed);
    follow.mutate(!followed, { onError: () => setFollowed(followed) });
  };
  return (
    <li className="flex items-center gap-3">
      <Avatar name={person.name} url={person.avatarUrl} />
      <Link to={`/profile/${person.username}`} className="min-w-0 flex-1 leading-tight">
        <span className="block truncate font-medium hover:underline">{person.name}</span>
        <span className="block truncate text-sm text-gray-500">@{person.username}</span>
      </Link>
      <button type="button" aria-pressed={followed} onClick={toggle} aria-label={`${followed ? "Deixar de seguir" : "Seguir"} ${person.name}`}
        className={`rounded-full px-3 py-1 text-sm font-medium ${followed ? "border border-gray-300 text-gray-700" : "bg-brand-700 text-white hover:bg-brand-900"}`}>
        {followed ? "Seguindo" : "Seguir"}
      </button>
    </li>
  );
}
