import type { UserAccount } from "../../../shared/api/types";
import { usePublishPost } from "../api";
import { PostEditor } from "./PostEditor";

/** The feed's first sheet. The question it answers is the page title above it. */
export function Composer({ user }: { user: UserAccount }) {
  const publish = usePublishPost();
  if (!user.emailVerified) {
    return (
      <p className="rounded-[20px] bg-amber-50 px-6 py-5 text-amber-900 sm:px-8">
        Confirme seu e-mail para publicar. O link está na sua caixa de entrada.
      </p>
    );
  }
  return (
    <div className="rounded-[20px] bg-white p-4 sm:px-6">
      <PostEditor label="Escreva um post" placeholder="Conte para quem segue você"
        submitLabel="Publicar" pending={publish.isPending} error={publish.error}
        onSubmit={(content) => publish.mutateAsync(content)} />
    </div>
  );
}
