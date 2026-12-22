import { FaChevronLeft } from "react-icons/fa";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError } from "../../shared/api/problem";
import type { Post } from "../../shared/api/types";
import { usePageTitle } from "../../shared/lib/pageTitle";
import { Avatar } from "../../shared/ui/Avatar";
import { Band, Columns, Overlap, Sheet } from "../../shared/ui/Page";
import { PostSkeleton } from "../../shared/ui/Skeleton";
import { StatusMessage } from "../../shared/ui/StatusMessage";
import { useSession } from "../auth";
import { FollowButton } from "../network";
import { usePost } from "./api";
import { PostCard } from "./components/PostCard";
import { TrendingTags } from "./components/TrendingTags";

/** A single post with its comments open: the target of shared links. */
export function PostPage() {
  const { id = "" } = useParams();
  const session = useSession();
  const navigate = useNavigate();
  const post = usePost(id);
  usePageTitle(post.data && `Post de ${post.data.author.name}`);
  const viewerId = session.status === "authenticated" ? session.user.id : null;

  return (
    <main>
      <Band bottom="pb-22">
        <Link to="/feed" className="inline-flex min-h-11 items-center gap-2 font-semibold text-soft hover:text-white">
          <FaChevronLeft aria-hidden="true" className="text-sm" /> Voltar para o feed
        </Link>
      </Band>
      <Overlap>
        <Columns hideAsideWhenNarrow aside={<>
          {post.data && <AuthorCard post={post.data} viewerId={viewerId} />}
          <TrendingTags />
        </>}>
          {post.data ? (
            <PostCard post={post.data} viewerId={viewerId} variant="page" commentsOpen onDeleted={() => void navigate("/feed")} />
          ) : post.error instanceof ApiError && post.error.status === 404 ? (
            <p className="rounded-[20px] bg-white p-8 text-center text-gray-600">Este post não existe mais.</p>
          ) : post.isPending ? (
            <PostSkeleton />
          ) : (
            <Sheet><StatusMessage error={post.error} /></Sheet>
          )}
        </Columns>
      </Overlap>
    </main>
  );
}

function AuthorCard({ post, viewerId }: { post: Post; viewerId: string | null }) {
  const { author } = post;
  return (
    <Sheet label={`Sobre ${author.name}`} className="flex flex-col items-start gap-4">
      <Avatar name={author.name} url={author.avatarUrl} size="lg" />
      <div className="leading-snug">
        <Link to={`/profile/${author.username}`} className="text-lg font-extrabold hover:underline">{author.name}</Link>
        <p className="text-sm text-gray-600">@{author.username}</p>
      </div>
      {viewerId !== null && viewerId !== author.id && <FollowButton userId={author.id} name={author.name} />}
    </Sheet>
  );
}
