import { useEffect } from "react";
import { useLocation, useParams } from "react-router";
import { ApiError } from "../../shared/api/problem";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Band, Columns, Overlap, PageTitle, Sheet } from "../../shared/ui/Page";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { tabLinkClass } from "../../shared/ui/styles";
import { useSession } from "../auth";
import { BlockedNotice } from "../moderation";
import { useProfile } from "./api";
import { BlogsSection } from "./components/BlogsSection";
import { GitHubSection } from "./components/GitHubSection";
import { ProfileBand, ProfileIntro } from "./components/ProfileHeader";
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
      <main>
        <Band><PageTitle subtitle={`Não existe ninguém com o username @${username}.`}>Perfil não encontrado</PageTitle></Band>
      </main>
    );
  }
  if (!profile) {
    return (
      <main>
        <Band />
        <Overlap><Sheet><StatusMessage loading={isPending} error={error} /></Sheet></Overlap>
      </main>
    );
  }

  const viewerId = session.status === "authenticated" ? session.user.id : null;
  const sectionProps = { userId: profile.id, isOwner: viewerId === profile.id, viewerId };

  return (
    <main>
      <ProfileBand profile={profile} isOwner={sectionProps.isOwner} />
      <Overlap>
        <Columns asideLabel="Mais sobre o perfil" asideBelowBand={!sectionProps.isOwner} aside={<>
          {sectionProps.isOwner && <ProfileCompleteness profile={profile} />}
          <SkillsSection {...sectionProps} />
          <GitHubSection userId={profile.id} githubLink={profile.links.github} isOwner={sectionProps.isOwner} />
          <BlogsSection {...sectionProps} />
        </>}>
          <ProfileIntro profile={profile} isOwner={sectionProps.isOwner} signedIn={viewerId !== null} />
          {!sectionProps.isOwner && viewerId && <BlockedNotice userId={profile.id} username={profile.username} />}
          <nav aria-label="Seções do perfil" className="flex gap-7 overflow-x-auto px-5 sm:px-8">
            {sections.map(([href, label]) => <a key={href} href={href} className={`${tabLinkClass(false)} shrink-0`}>{label}</a>)}
          </nav>
          <PortfolioSection {...sectionProps} />
          <WorksSection {...sectionProps} />
          <RecommendationsSection {...sectionProps} />
          <PostsSection userId={profile.id} name={profile.name} viewerId={viewerId} />
        </Columns>
      </Overlap>
    </main>
  );
}

const sections = [
  ["#portfolio", "Projetos"], ["#works", "Experiências"], ["#recommendations", "Recomendações"], ["#posts", "Posts"],
  ["#skills", "Habilidades"], ["#blog", "Artigos"],
] as const;
