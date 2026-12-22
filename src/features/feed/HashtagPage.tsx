import { useParams } from "react-router";
import { useSession } from "../auth";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { normalizeTag } from "../../shared/lib/tokens";
import { Band, Columns, Overlap, PageTitle } from "../../shared/ui/Page";
import { PostList } from "./components/PostList";
import { TrendingTags } from "./components/TrendingTags";

/** Every post with a tag, newest first. "/tags/Java" and "/tags/java" show the same posts. */
export function HashtagPage() {
  const session = useSession();
  const tag = normalizeTag(useParams().tag ?? "");
  usePageTitle(`#${tag}`);
  const viewerId = session.status === "authenticated" ? session.user.id : null;

  return (
    <main>
      <Band>
        <PageTitle subtitle="Posts com esta hashtag, dos mais recentes aos mais antigos.">#{tag}</PageTitle>
      </Band>
      <Overlap>
        <Columns hideAsideWhenNarrow aside={<TrendingTags />}>
          <PostList key={tag} scope={{ kind: "tag", tag }} viewerId={viewerId} label={`Posts com #${tag}`}
            empty={<p className="rounded-[20px] bg-white p-8 text-center text-gray-600">Ninguém usou #{tag} ainda.</p>} />
        </Columns>
      </Overlap>
    </main>
  );
}
