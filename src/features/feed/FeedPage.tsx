import { Link, useSearchParams } from "react-router";
import { SignInLink, useSession } from "../auth";
import { WhoToFollow } from "../network";
import { ProfileCompletenessCard } from "../profile";
import type { UserAccount } from "../../shared/api/types";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Band, Columns, Overlap, PageTitle, Sheet } from "../../shared/ui/Page";
import { Tabs } from "../../shared/ui/Tabs";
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
    <main>
      <Band>
        <FeedTitle firstName={signedIn ? session.user.name.split(" ")[0] : undefined} />
        <h2 className="sr-only">Feed</h2>
      </Band>
      <Overlap>
        <Columns hideAsideWhenNarrow aside={<FeedAside user={signedIn ? session.user : null} />}>
          {signedIn && <Composer user={session.user} />}
          {signedIn && (
            <Tabs label="Feeds" items={tabs} active={tab}
              onSelect={(id) => setParams(id === "explore" ? { tab: "explore" } : {})} />
          )}
          <NewPostsBanner scope={scope} />
          <PostList key={tab} scope={scope} viewerId={viewerId} label={tab === "following" ? "Seu feed" : "Explorar"}
            empty={<EmptyFeed following={tab === "following"} />} />
        </Columns>
      </Overlap>
    </main>
  );
}

function FeedAside({ user }: { user: UserAccount | null }) {
  return (
    <>
      {user && <ProfileCompletenessCard user={user} />}
      {user ? <WhoToFollow /> : <SignInCard />}
      <TrendingTags />
    </>
  );
}

function FeedTitle({ firstName }: { firstName: string | undefined }) {
  return firstName
    ? <PageTitle>No que você está trabalhando, {firstName}?</PageTitle>
    : <PageTitle subtitle="Posts de quem faz tecnologia, dos mais recentes aos mais antigos.">O que as pessoas estão construindo hoje</PageTitle>;
}

function EmptyFeed({ following }: { following: boolean }) {
  return (
    <div className="rounded-[20px] bg-white p-8 text-center text-gray-600">
      {following ? (
        <>
          <p className="font-semibold text-gray-900">Seu feed está vazio.</p>
          <p className="mt-1">Siga pessoas para ver o que elas publicam, ou <Link to="?tab=explore" className="font-semibold text-brand-500 underline">explore</Link> os posts da comunidade.</p>
        </>
      ) : (
        <p>Ninguém publicou nada ainda. Que tal ser a primeira pessoa?</p>
      )}
    </div>
  );
}

function SignInCard() {
  return (
    <Sheet>
      <p className="text-lg font-extrabold">Faça parte da Wint</p>
      <p className="mt-1 text-gray-600">Entre para publicar, curtir, comentar e seguir pessoas.</p>
      <SignInLink className="mt-5 w-full justify-center bg-brand-900 text-white hover:bg-brand-700 hover:text-white" />
    </Sheet>
  );
}
