import { PostList } from "../../feed";

type Props = { userId: string; name: string; viewerId: string | null };

export function PostsSection({ userId, name, viewerId }: Props) {
  return (
    <section id="posts" aria-labelledby="posts-title" className="mx-auto w-[94%] max-w-2xl scroll-mt-20 py-10">
      <h2 id="posts-title" className="mb-6 text-3xl font-bold">Posts</h2>
      <PostList scope={{ kind: "user", userId }} viewerId={viewerId} label={`Posts de ${name}`}
        empty={<p className="rounded-xl bg-gray-50 p-6 text-center text-gray-500">Nenhum post publicado ainda.</p>} />
    </section>
  );
}
