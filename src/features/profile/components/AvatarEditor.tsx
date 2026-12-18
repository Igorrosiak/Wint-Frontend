import { useRef, useState, type ChangeEvent } from "react";
import { FaCamera } from "react-icons/fa";
import { errorMessage } from "../../../shared/api/problem";
import type { UserProfile } from "../../../shared/api/types";
import { Avatar } from "../../../shared/ui/Avatar";
import { toastStore } from "../../../shared/ui/toast";
import { AVATAR_MAX_BYTES, AVATAR_TYPES, useAvatar } from "../api";

/** Checked here for instant feedback; the API checks again, by the file's real bytes. */
function rejectReason(file: File): string | null {
  if (!AVATAR_TYPES.includes(file.type)) return "Envie uma imagem JPEG ou PNG.";
  if (file.size > AVATAR_MAX_BYTES) return "A imagem deve ter no máximo 5 MB.";
  return null;
}

export function AvatarEditor({ profile }: { profile: UserProfile }) {
  const input = useRef<HTMLInputElement>(null);
  const { upload, remove } = useAvatar(profile.username);
  const [preview, setPreview] = useState<string | null>(null);
  const busy = upload.isPending || remove.isPending;

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reason = rejectReason(file);
    if (reason) {
      toastStore.error(reason);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    try {
      await upload.mutateAsync(file);
      toastStore.success("Foto atualizada");
    } catch (error) {
      toastStore.error(errorMessage(error));
    } finally {
      setPreview(null);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" onClick={() => input.current?.click()} disabled={busy} aria-label="Trocar foto de perfil"
        className="group relative rounded-full ring-4 ring-white focus-visible:ring-brand-500">
        <Avatar name={profile.name} url={preview ?? profile.avatarUrl} size="xl" className={busy ? "opacity-60" : ""} />
        <span className="absolute inset-0 grid place-items-center rounded-full bg-black/40 text-2xl text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <FaCamera aria-hidden="true" />
        </span>
      </button>
      <input ref={input} type="file" accept={AVATAR_TYPES.join(",")} hidden onChange={(event) => void onPick(event)} />
      {profile.avatarUrl && (
        <button type="button" disabled={busy} onClick={() => remove.mutate(undefined, { onError: (e) => toastStore.error(errorMessage(e)) })}
          className="text-xs text-gray-500 hover:text-red-600">
          Remover foto
        </button>
      )}
    </div>
  );
}
