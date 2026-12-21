import { useParams } from "react-router";
import { useSession } from "../auth";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { normalizeTag } from "../../shared/lib/tokens";
import { PostList } from "./components/PostList";
import { TrendingTags } from "./components/TrendingTags";

/** Every post with a tag, newest first. "/tags/Java" and "/tags/java" show the same posts. */
export function HashtagPage() {
  const session = useSession();
  const tag = normalizeTag(useParams().tag ?? "");
  usePageTitle(`#${tag}`);
  const viewerId = session.status === "authenticated" ? session.user.id : null;

  return (
    <main className="mx-auto grid w-[94%] max-w-5xl gap-8 py-6 lg:grid-cols-[1fr_300px]">
      <div className="flex min-w-0 flex-col gap-4">
        <header>
          <h1 className="text-2xl font-bold break-words">#{tag}</h1>
          <p className="text-sm text-gray-500">Posts com esta hashtag, dos mais recentes aos mais antigos.</p>
        </header>
        <PostList key={tag} scope={{ kind: "tag", tag }} viewerId={viewerId} label={`Posts com #${tag}`}
          empty={<p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-600">
            Ninguém usou #{tag} ainda.
          </p>} />
      </div>
      <aside className="hidden flex-col gap-4 lg:flex">
        <TrendingTags />
      </aside>
    </main>
  );
}
