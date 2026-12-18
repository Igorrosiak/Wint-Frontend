import { useParams } from "react-router";
import { ApiError } from "../../shared/api/problem";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useSession } from "../auth";
import { useProfile } from "./api";
import { BlogsSection } from "./components/BlogsSection";
import { HeroBanner } from "./components/HeroBanner";
import { PostsSection } from "./components/PostsSection";
import { PortfolioSection } from "./components/PortfolioSection";
import { RecommendationsSection } from "./components/RecommendationsSection";
import { SkillsSection } from "./components/SkillsSection";
import { WorksSection } from "./components/WorksSection";

export function ProfilePage() {
  const { username = "" } = useParams();
  const session = useSession();
  const { data: profile, isPending, error } = useProfile(username);

  if (error instanceof ApiError && error.status === 404) {
    return (
      <main className="grid min-h-[60vh] place-items-center text-center">
        <div>
          <h1 className="text-4xl font-bold text-brand-700">Perfil não encontrado</h1>
          <p className="mt-3 text-lg text-gray-600">Não existe ninguém com o username @{username}.</p>
        </div>
      </main>
    );
  }
  if (!profile) {
    return <main className="p-10"><StatusMessage loading={isPending} error={error} /></main>;
  }

  const viewerId = session.status === "authenticated" ? session.user.id : null;
  const sectionProps = { userId: profile.id, isOwner: viewerId === profile.id, viewerId };

  return (
    <main>
      <HeroBanner profile={profile} isOwner={sectionProps.isOwner} signedIn={viewerId !== null} />
      <PostsSection userId={profile.id} name={profile.name} viewerId={viewerId} />
      <SkillsSection {...sectionProps} />
      <PortfolioSection {...sectionProps} />
      <WorksSection {...sectionProps} />
      <BlogsSection {...sectionProps} />
      <RecommendationsSection {...sectionProps} />
    </main>
  );
}
