import { Link, useSearchParams } from "react-router";
import { SignInLink, useSession } from "../auth";
import { WhoToFollow } from "../network";
import { ProfileCompletenessCard } from "../profile";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Composer } from "./components/Composer";
import { NewPostsBanner } from "./components/NewPostsBanner";
import { PostList } from "./components/PostList";
import { TrendingTags } from "./components/TrendingTags";
import type { FeedScope } from "./cache";

const tabs = [
  { id: "following", label: "Seguindo" },
  { id: "explore", label: "Explorar" },
] as const;

export function FeedPage() {
  usePageTitle("Feed");
  const session = useSession();
  const [params, setParams] = useSearchParams();
  const signedIn = session.status === "authenticated";
  const tab = signedIn && params.get("tab") !== "explore" ? "following" : "explore";
  const scope: FeedScope = tab === "following" ? { kind: "feed" } : { kind: "explore" };
  const viewerId = signedIn ? session.user.id : null;

  return (
    <main className="mx-auto grid w-[94%] max-w-5xl gap-8 py-6 lg:grid-cols-[1fr_300px]">
      <div className="flex min-w-0 flex-col gap-4">
        <h1 className="sr-only">Feed</h1>
        {signedIn && <Composer user={session.user} />}
        {signedIn && (
          <div role="tablist" aria-label="Feeds" className="flex gap-2 border-b border-gray-200">
            {tabs.map((item) => (
              <button key={item.id} type="button" role="tab" aria-selected={tab === item.id}
                onClick={() => setParams(item.id === "explore" ? { tab: "explore" } : {})}
                className={`-mb-px border-b-2 px-4 py-2 font-medium ${
                  tab === item.id ? "border-brand-700 text-brand-700" : "border-transparent text-gray-500 hover:text-gray-800"
                }`}>
                {item.label}
              </button>
            ))}
          </div>
        )}
        <NewPostsBanner scope={scope} />
        <PostList key={tab} scope={scope} viewerId={viewerId} label={tab === "following" ? "Seu feed" : "Explorar"}
          empty={<EmptyFeed following={tab === "following"} />} />
      </div>
      <aside className="hidden flex-col gap-4 lg:flex">
        {signedIn && <ProfileCompletenessCard user={session.user} />}
        {signedIn ? <WhoToFollow /> : <SignInCard />}
        <TrendingTags />
      </aside>
    </main>
  );
}

function EmptyFeed({ following }: { following: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-600">
      {following ? (
        <>
          <p className="font-medium">Seu feed está vazio.</p>
          <p className="mt-1">Siga pessoas para ver o que elas publicam, ou <Link to="?tab=explore" className="text-brand-700 underline">explore</Link> os posts da comunidade.</p>
        </>
      ) : (
        <p>Ninguém publicou nada ainda. Que tal ser a primeira pessoa?</p>
      )}
    </div>
  );
}

function SignInCard() {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="font-semibold">Faça parte da Wint</p>
      <p className="mt-1 text-sm text-gray-600">Entre para publicar, curtir, comentar e seguir pessoas.</p>
      <SignInLink className="mt-4 block text-center" />
    </div>
  );
}
