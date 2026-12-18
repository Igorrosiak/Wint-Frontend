import type { UserAccount } from "../../../shared/api/types";
import { Avatar } from "../../../shared/ui/Avatar";
import { usePublishPost } from "../api";
import { PostEditor } from "./PostEditor";

export function Composer({ user }: { user: UserAccount }) {
  const publish = usePublishPost();
  return (
    <div className="flex gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <Avatar name={user.name} url={user.avatarUrl} />
      <PostEditor label="Escreva um post" placeholder={`No que você está trabalhando, ${user.name.split(" ")[0]}?`}
        submitLabel="Publicar" pending={publish.isPending} error={publish.error}
        onSubmit={(content) => publish.mutateAsync(content)} />
    </div>
  );
}
