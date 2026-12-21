import { useNavigate, useParams } from "react-router";
import { formatDate } from "../../shared/lib/format";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Button } from "../../shared/ui/Button";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useBlogPost } from "./api";

export function BlogPostPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: post, isPending, error } = useBlogPost(id);
  usePageTitle(post?.title);

  return (
    <main className="mx-auto w-[90%] max-w-3xl py-10">
      <Button variant="ghost" onClick={() => void navigate(-1)}>← Voltar</Button>
      <StatusMessage loading={isPending} error={error} />
      {post && (
        <article className="mt-6">
          {post.image && <img src={post.image} alt="" className="max-h-[420px] w-full rounded-xl object-cover" />}
          <p className="mt-6 text-sm text-gray-500">{formatDate(post.publishedAt)}</p>
          <h1 className="mt-2 text-4xl font-bold">{post.title}</h1>
          <p className="mt-3 text-xl text-gray-600">{post.description}</p>
          <div className="mt-8 text-lg leading-relaxed whitespace-pre-wrap text-gray-800">{post.content}</div>
        </article>
      )}
    </main>
  );
}
