import { Link } from "react-router";
import { useTrendingTags } from "../api";

const people = (count: number) => (count === 1 ? "1 pessoa" : `${count} pessoas`);

/** What people are talking about this week, ranked by the API by people, not by post count. */
export function TrendingTags() {
  const trending = useTrendingTags();
  const tags = trending.data ?? [];
  if (tags.length === 0) {
    return null;
  }
  return (
    <section aria-labelledby="trending-tags" className="px-1 sm:px-6">
      <h2 id="trending-tags" className="mb-4 text-xl font-extrabold tracking-tight">Em alta na semana</h2>
      <ol className="flex flex-col gap-3">
        {tags.map((tag) => (
          <li key={tag.tag}>
            <Link to={`/tags/${encodeURIComponent(tag.tag)}`} className="group flex min-h-7 items-baseline justify-between gap-3">
              <span className="truncate font-bold text-brand-900 group-hover:underline">#{tag.tag}</span>
              <span className="shrink-0 text-xs text-gray-600">{people(tag.people)} · {tag.posts} {tag.posts === 1 ? "post" : "posts"}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
