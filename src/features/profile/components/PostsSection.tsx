import { PostList } from "../../feed";

type Props = { userId: string; name: string; viewerId: string | null };

/** Not a sheet of its own: each post already is one. */
export function PostsSection({ userId, name, viewerId }: Props) {
  return (
    <section id="posts" aria-labelledby="posts-title" className="scroll-mt-6">
      <h2 id="posts-title" className="mb-4 px-5 text-[1.375rem] font-extrabold tracking-tight sm:px-8">Posts</h2>
      <PostList scope={{ kind: "user", userId }} viewerId={viewerId} label={`Posts de ${name}`}
        empty={<p className="rounded-[20px] bg-white p-6 text-center text-gray-600">Nenhum post publicado ainda.</p>} />
    </section>
  );
}
