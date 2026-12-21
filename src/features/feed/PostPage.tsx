import { Link, useNavigate, useParams } from "react-router";
import { ApiError } from "../../shared/api/problem";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { PostSkeleton } from "../../shared/ui/Skeleton";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useSession } from "../auth";
import { usePost } from "./api";
import { PostCard } from "./components/PostCard";

/** A single post with its comments open: the target of shared links. */
export function PostPage() {
  const { id = "" } = useParams();
  const session = useSession();
  const navigate = useNavigate();
  const post = usePost(id);
  usePageTitle(post.data && `Post de ${post.data.author.name}`);

  return (
    <main className="mx-auto w-[94%] max-w-2xl py-6">
      <Link to="/feed" className="text-sm font-medium text-brand-700 hover:underline">← Voltar para o feed</Link>
      <div className="mt-4">
        {post.data ? (
          <PostCard post={post.data} viewerId={session.status === "authenticated" ? session.user.id : null}
            commentsOpen onDeleted={() => void navigate("/feed")} />
        ) : post.error instanceof ApiError && post.error.status === 404 ? (
          <p className="rounded-xl bg-white p-8 text-center text-gray-600">Este post não existe mais.</p>
        ) : post.isPending ? (
          <PostSkeleton />
        ) : (
          <StatusMessage error={post.error} />
        )}
      </div>
    </main>
  );
}
