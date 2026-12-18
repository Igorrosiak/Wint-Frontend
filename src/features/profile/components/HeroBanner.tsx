import profileImage from "../../../assets/profile-image.png";
import type { UserProfile } from "../../../shared/api/types";
import { Button } from "../../../shared/ui/Button";
import { SocialLinks } from "../../../shared/ui/SocialLinks";
import { EditProfileDialog } from "./EditProfileDialog";
import { useDialog } from "./useDialog";

export function HeroBanner({ profile, isOwner }: { profile: UserProfile; isOwner: boolean }) {
  const dialog = useDialog();

  return (
    <section className="mx-auto flex min-h-[80vh] w-[90%] max-w-6xl flex-col-reverse items-center justify-center gap-10 py-10 md:flex-row">
      <div className="text-center md:w-1/2 md:text-left">
        <p className="text-gray-500">@{profile.username}</p>
        <h1 className="my-4 text-4xl font-bold md:text-6xl">{profile.name}</h1>
        <p className="py-4 text-lg whitespace-pre-line">{profile.presentation ?? "Seja bem-vindo(a) ao meu perfil da Wint!"}</p>
        <div className="flex flex-wrap items-center justify-center gap-6 md:justify-start">
          <SocialLinks links={profile.links} size={32} />
          {isOwner && <Button variant="secondary" onClick={dialog.show}>Editar perfil</Button>}
        </div>
      </div>
      <img src={profileImage} alt="" className="w-72 md:w-1/2" />
      {isOwner && <EditProfileDialog profile={profile} open={dialog.open} onClose={dialog.hide} />}
    </section>
  );
}
