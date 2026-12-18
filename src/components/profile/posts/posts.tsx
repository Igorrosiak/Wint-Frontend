import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useFetch } from "../../../hooks";
import getPostsByUserId from "../../../services/post/getPostsByUserId";
import postPost from "../../../services/post/postPost";
import putPost from "../../../services/post/putPost";
import deletePost from "../../../services/post/deletePost";
import likePost from "../../../services/post/likePost";
import { Post, PostPayload } from "../../../types/post";
import CreatePostModal from "../../modals/createPostModal";

interface PostsProps {
  userId: string;
  isOwner: boolean;
}

const Posts = ({ userId, isOwner }: PostsProps) => {
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingPost, setEditingPost] = useState<Post | undefined>();

  const fetchPosts = useMemo(() => {
    return () => getPostsByUserId(userId);
  }, [userId]);

  const { data: posts, setData: setPosts, loading, error, refetch } = useFetch(fetchPosts, [fetchPosts]);

  const createMutation = useMutation(postPost, () => {
    setIsCreateOpen(false);
    void refetch();
  });

  const updateMutation = useMutation(putPost, () => {
    setEditingPost(undefined);
    void refetch();
  });

  const deleteMutation = useMutation(deletePost, () => {
    void refetch();
  });

  const likeMutation = useMutation(likePost);

  const handleCreatePost = async (payload: PostPayload) => {
    await createMutation.mutate(payload);
  };

  const handleEditPost = async (payload: PostPayload) => {
    if (!editingPost) {
      return;
    }

    await updateMutation.mutate({ id: editingPost.id, data: payload });
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este post?")) {
      return;
    }

    await deleteMutation.mutate(postId);
  };

  const handleLikePost = async (postId: string) => {
    const likedPost = await likeMutation.mutate(postId);
    if (!likedPost || !posts) {
      return;
    }

    setPosts(posts.map((post) => (post.id === postId ? likedPost : post)));
  };

  return (
    <section id="posts" className="w-[80%] mx-auto py-14 max-[300px]:w-[90%]">
      <div className="flex justify-between items-center gap-3">
        <div>
          <h3 className="text-gray-400">- P O S T S</h3>
          <h1 className="my-4 text-5xl font-bold max-md:text-4xl">Publicacoes</h1>
        </div>
        {isOwner && (
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-[#2C1586] text-white"
            onClick={() => setIsCreateOpen(true)}
          >
            Novo Post
          </button>
        )}
      </div>

      {loading && <p>Carregando posts...</p>}
      {error && <p className="text-red-500">{error.message}</p>}

      {!loading && posts && posts.length === 0 && <p>Ainda nao existem posts.</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {posts?.map((post) => (
          <article key={post.id} className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
            {post.image && (
              <img src={post.image} alt={post.title} className="w-full h-56 object-cover rounded-lg mb-4" />
            )}
            <h2 className="text-xl font-semibold">{post.title}</h2>
            <p className="text-gray-600 mt-2 line-clamp-3">{post.content}</p>
            <p className="text-sm text-gray-400 mt-2">
              {new Date(post.createdAt).toLocaleDateString("pt-BR")}
            </p>

            <div className="mt-4 flex justify-between gap-2">
              <Link className="text-[#2C1586] font-medium" to={`/post/${post.id}`}>
                Abrir post
              </Link>
              <div className="flex gap-2">
                {!isOwner && (
                  <button
                    type="button"
                    className="px-3 py-1 rounded-lg border border-gray-300"
                    onClick={() => void handleLikePost(post.id)}
                  >
                    Curtir ({post.likes})
                  </button>
                )}
                {isOwner && (
                  <>
                    <button
                      type="button"
                      className="px-3 py-1 rounded-lg border border-gray-300"
                      onClick={() => setEditingPost(post)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="px-3 py-1 rounded-lg border border-red-300 text-red-500"
                      onClick={() => void handleDeletePost(post.id)}
                    >
                      Excluir
                    </button>
                  </>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <CreatePostModal
        isOpen={isCreateOpen}
        title="Criar novo post"
        isLoading={createMutation.loading}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={(payload) => void handleCreatePost(payload)}
      />

      <CreatePostModal
        isOpen={!!editingPost}
        title="Editar post"
        initialData={
          editingPost
            ? {
                title: editingPost.title,
                content: editingPost.content,
                image: editingPost.image,
              }
            : undefined
        }
        isLoading={updateMutation.loading}
        onClose={() => setEditingPost(undefined)}
        onSubmit={(payload) => void handleEditPost(payload)}
      />
    </section>
  );
};

export default Posts;
