import { useEffect } from "react";
import { useLocation, useParams } from "react-router";
import { ApiError } from "../../shared/api/problem";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useSession } from "../auth";
import { BlockedNotice } from "../moderation";
import { useProfile } from "./api";
import { BlogsSection } from "./components/BlogsSection";
import { GitHubSection } from "./components/GitHubSection";
import { HeroBanner } from "./components/HeroBanner";
import { PostsSection } from "./components/PostsSection";
import { ProfileCompleteness } from "./components/ProfileCompleteness";
import { PortfolioSection } from "./components/PortfolioSection";
import { RecommendationsSection } from "./components/RecommendationsSection";
import { SkillsSection } from "./components/SkillsSection";
import { WorksSection } from "./components/WorksSection";

/** A link such as /profile/ada#skills arrives before the sections exist; scroll once they do. */
function useScrollToHash(ready: boolean) {
  const { hash } = useLocation();
  useEffect(() => {
    if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView?.({ behavior: "smooth" });
  }, [ready, hash]);
}

export function ProfilePage() {
  const { username = "" } = useParams();
  const session = useSession();
  const { data: profile, isPending, error } = useProfile(username);
  usePageTitle(profile && `${profile.name} (@${profile.username})`);
  useScrollToHash(profile !== undefined);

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
      {sectionProps.isOwner && <ProfileCompleteness profile={profile} />}
      {!sectionProps.isOwner && viewerId && <BlockedNotice userId={profile.id} username={profile.username} />}
      <PostsSection userId={profile.id} name={profile.name} viewerId={viewerId} />
      <SkillsSection {...sectionProps} />
      <PortfolioSection {...sectionProps} />
      <GitHubSection userId={profile.id} githubLink={profile.links.github} isOwner={sectionProps.isOwner} />
      <WorksSection {...sectionProps} />
      <BlogsSection {...sectionProps} />
      <RecommendationsSection {...sectionProps} />
    </main>
  );
}
