import type { UserProfile } from "../../../shared/api/types";
import { Avatar } from "../../../shared/ui/Avatar";
import { Button } from "../../../shared/ui/Button";
import { SocialLinks } from "../../../shared/ui/SocialLinks";
import { Link } from "react-router";
import { MessageButton } from "../../messages";
import { BlockButton, ReportButton } from "../../moderation";
import { FollowButton, FollowStatsBar } from "../../network";
import { AvatarEditor } from "./AvatarEditor";
import { EditProfileDialog } from "./EditProfileDialog";
import { ResumeActions } from "./ResumeActions";
import { useDialog } from "./useDialog";

type HeroBannerProps = { profile: UserProfile; isOwner: boolean; signedIn: boolean };

const sections = [
  ["#posts", "Posts"], ["#skills", "Habilidades"], ["#portfolio", "Projetos"], ["#works", "Experiências"],
  ["#github", "GitHub"], ["#blog", "Artigos"], ["#recommendations", "Recomendações"],
] as const;

export function HeroBanner({ profile, isOwner, signedIn }: HeroBannerProps) {
  const dialog = useDialog();

  return (
    <section id="profile" className="border-b border-gray-100 bg-gradient-to-b from-brand-50 to-white">
      <div className="mx-auto flex w-[94%] max-w-5xl flex-col items-center gap-6 pt-10 pb-4 text-center md:flex-row md:items-start md:text-left">
        {isOwner ? <AvatarEditor profile={profile} /> : <Avatar name={profile.name} url={profile.avatarUrl} size="xl" className="ring-4 ring-white" />}
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold md:text-4xl">{profile.name}</h1>
          <p className="text-gray-500">@{profile.username}</p>
          <div className="mt-2 flex justify-center md:justify-start"><FollowStatsBar userId={profile.id} /></div>
          <p className="mt-4 text-lg whitespace-pre-line">{profile.presentation ?? "Seja bem-vindo(a) ao meu perfil da Wint!"}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 md:justify-start">
            {isOwner && <Button variant="secondary" onClick={dialog.show}>Editar perfil</Button>}
            {isOwner && <Link to="/settings/account" className="text-sm text-gray-500 hover:underline">Configurações da conta</Link>}
            {!isOwner && signedIn && (
              <>
                <FollowButton userId={profile.id} name={profile.name} />
                <MessageButton username={profile.username} />
              </>
            )}
            <SocialLinks links={profile.links} size={28} />
            <ResumeActions username={profile.username} isOwner={isOwner} />
            {!isOwner && signedIn && (
              <span className="flex items-center gap-1">
                <BlockButton userId={profile.id} name={profile.name} />
                <ReportButton target={{ kind: "user", id: profile.id }} className="text-sm" />
              </span>
            )}
          </div>
        </div>
      </div>
      <nav aria-label="Seções do perfil" className="mx-auto flex w-[94%] max-w-5xl gap-6 overflow-x-auto py-3 text-sm font-semibold text-gray-600">
        {sections.map(([href, label]) => <a key={href} href={href} className="shrink-0 hover:text-brand-700">{label}</a>)}
      </nav>
      {isOwner && <EditProfileDialog profile={profile} open={dialog.open} onClose={dialog.hide} />}
    </section>
  );
}
