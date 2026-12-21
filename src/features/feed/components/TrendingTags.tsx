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
    <section aria-labelledby="trending-tags" className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <h2 id="trending-tags" className="mb-3 font-semibold">Em alta na semana</h2>
      <ol className="flex flex-col gap-2">
        {tags.map((tag) => (
          <li key={tag.tag}>
            <Link to={`/tags/${encodeURIComponent(tag.tag)}`} className="group block leading-tight">
              <span className="block truncate font-medium text-brand-700 group-hover:underline">#{tag.tag}</span>
              <span className="block text-xs text-gray-500">{people(tag.people)} · {tag.posts} {tag.posts === 1 ? "post" : "posts"}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
