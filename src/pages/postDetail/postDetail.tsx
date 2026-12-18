import { Link, useParams } from "react-router-dom";
import Header from "../../components/header/header";
import { useMemo } from "react";
import getPostById from "../../services/post/getPostById";
import { useFetch, useMutation } from "../../hooks";
import likePost from "../../services/post/likePost";

const PostDetail = () => {
  const postId = useParams().postId;

  const fetchPost = useMemo(() => {
    if (!postId) {
      return async () => {
        throw new Error("Post invalido");
      };
    }

    return () => getPostById(postId);
  }, [postId]);

  const { data: post, setData: setPost, loading, error } = useFetch(fetchPost, [fetchPost]);
  const likeMutation = useMutation(likePost);

  const handleLike = async () => {
    if (!post?.id) {
      return;
    }

    const likedPost = await likeMutation.mutate(post.id);
    if (likedPost) {
      setPost(likedPost);
    }
  };

  return (
    <>
      <Header />
      <main className="w-[80%] mx-auto py-10 max-[300px]:w-[90%]">
        <Link to="/feed" className="text-[#2C1586] font-medium">
          Voltar ao Feed
        </Link>

        {loading && <p className="mt-6">Carregando post...</p>}
        {error && <p className="mt-6 text-red-500">{error.message}</p>}

        {post && (
          <article className="mt-6 border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
            {post.image && (
              <img src={post.image} alt={post.title} className="w-full max-h-[420px] object-cover rounded-lg" />
            )}
            <h1 className="text-4xl font-bold mt-4">{post.title}</h1>
            <p className="text-sm text-gray-500 mt-2">
              {post.user?.name} • {new Date(post.createdAt).toLocaleDateString("pt-BR")}
            </p>
            <p className="text-lg text-gray-700 mt-5 whitespace-pre-wrap">{post.content}</p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                className="px-3 py-1 rounded-lg border border-gray-300"
                onClick={() => void handleLike()}
              >
                Curtir ({post.likes})
              </button>
              <p className="text-gray-500">Comentarios: {post.commentsCount}</p>
            </div>
          </article>
        )}
      </main>
    </>
  );
};

export default PostDetail;
