import { Link } from "react-router";
import type { UserProfile } from "../../../shared/api/types";
import { Avatar } from "../../../shared/ui/Avatar";
import { Button } from "../../../shared/ui/Button";
import { buttonClass } from "../../../shared/ui/styles";
import { Menu } from "../../../shared/ui/Menu";
import { Band } from "../../../shared/ui/Page";
import { SocialLinks } from "../../../shared/ui/SocialLinks";
import { MessageButton } from "../../messages";
import { BlockButton, ReportButton } from "../../moderation";
import { FollowButton, FollowStatsBar } from "../../network";
import { AvatarEditor } from "./AvatarEditor";
import { EditProfileDialog } from "./EditProfileDialog";
import { ResumeActions } from "./ResumeActions";
import { useDialog } from "./useDialog";

type Props = { profile: UserProfile; isOwner: boolean; signedIn: boolean };

/** Name and numbers on the band; who the person is and what you can do, on the sheet under it. */
export function ProfileBand({ profile, isOwner }: Omit<Props, "signedIn">) {
  return (
    <Band bottom="pb-24">
      <div id="profile" className="flex flex-wrap items-center gap-x-6 gap-y-4">
        {isOwner ? <AvatarEditor profile={profile} />
          : <Avatar name={profile.name} url={profile.avatarUrl} size="xl" className="ring-4 ring-lilac/80" />}
        <div className="min-w-0">
          <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight font-extrabold tracking-tight break-words">{profile.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 text-lg text-soft">
            <span>@{profile.username}</span>
            <FollowStatsBar userId={profile.id} />
          </div>
        </div>
      </div>
    </Band>
  );
}

export function ProfileIntro({ profile, isOwner, signedIn }: Props) {
  const dialog = useDialog();
  return (
    <section aria-label="Apresentação" className="flex flex-wrap items-center gap-x-8 gap-y-5 rounded-[20px] bg-white px-5 py-6 sm:px-8">
      <p className="min-w-0 flex-[1_1_260px] text-[1.0625rem] leading-relaxed whitespace-pre-line">
        {profile.presentation ?? "Seja bem-vindo(a) ao meu perfil da Wint!"}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {isOwner && <Button onClick={dialog.show}>Editar perfil</Button>}
        {!isOwner && signedIn && (
          <>
            <FollowButton userId={profile.id} name={profile.name} />
            <MessageButton username={profile.username} />
          </>
        )}
        <ResumeActions username={profile.username} isOwner={isOwner} />
        {isOwner && <Link to="/settings/account" aria-label="Configurações da conta" className={buttonClass("ghost", "px-3")}>Configurações</Link>}
        {!isOwner && signedIn && (
          <Menu label="Mais opções do perfil">
            {() => (
              <div className="flex flex-col items-start gap-1 p-1">
                <BlockButton userId={profile.id} name={profile.name} />
                <ReportButton target={{ kind: "user", id: profile.id }} className="min-h-10 text-sm" />
              </div>
            )}
          </Menu>
        )}
      </div>
      {Object.values(profile.links).some(Boolean) && <div className="w-full"><SocialLinks links={profile.links} size={22} /></div>}
      {isOwner && <EditProfileDialog profile={profile} open={dialog.open} onClose={dialog.hide} />}
    </section>
  );
}
