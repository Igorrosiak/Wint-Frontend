import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/header/header";
import getPostsFeed from "../../services/post/getPostsFeed";
import getPosts from "../../services/post/getPosts";
import likePost from "../../services/post/likePost";
import { useFetch, useMutation } from "../../hooks";
import { Post } from "../../types/post";
import CreatePostModal from "../../components/modals/createPostModal";
import postPost from "../../services/post/postPost";
import getFollowing from "../../services/follow/getFollowing";

const Feed = () => {
  const [activeTab, setActiveTab] = useState<"forYou" | "explore">("forYou");
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);

  const fetchForYou = useMemo(
    () => async () => {
      try {
        return await getPostsFeed();
      } catch {
        const [allPosts, followingUsers] = await Promise.all([getPosts(), getFollowing()]);
        return allPosts.filter((post) => followingUsers.includes(post.user?.id));
      }
    },
    []
  );
  const fetchExplore = useMemo(() => getPosts, []);

  const forYouState = useFetch(fetchForYou, [fetchForYou]);
  const exploreState = useFetch(fetchExplore, [fetchExplore]);

  const likeMutation = useMutation(likePost);
  const createMutation = useMutation(postPost, () => {
    setIsCreateOpen(false);
    void forYouState.refetch();
    void exploreState.refetch();
  });

  const state = activeTab === "forYou" ? forYouState : exploreState;

  const handleLikePost = async (postId: string) => {
    const updatedPost = await likeMutation.mutate(postId);
    if (!updatedPost || !state.data) {
      return;
    }

    state.setData(state.data.map((item: Post) => (item.id === postId ? updatedPost : item)));
  };

  return (
    <>
      <Header />
      <main className="w-[80%] mx-auto py-10 max-[300px]:w-[90%]">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold">Feed</h1>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#2C1586] text-white"
          >
            Criar Post
          </button>
        </div>

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("forYou")}
            className={`px-4 py-2 rounded-lg border ${
              activeTab === "forYou" ? "bg-[#2C1586] text-white border-[#2C1586]" : "border-gray-300"
            }`}
          >
            Para voce
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("explore")}
            className={`px-4 py-2 rounded-lg border ${
              activeTab === "explore" ? "bg-[#2C1586] text-white border-[#2C1586]" : "border-gray-300"
            }`}
          >
            Explorar
          </button>
        </div>

        {state.loading && <p className="mt-6">Carregando feed...</p>}
        {state.error && <p className="mt-6 text-red-500">{state.error.message}</p>}

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {state.data?.map((post) => (
            <article key={post.id} className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
              {post.image && <img src={post.image} alt={post.title} className="w-full h-56 object-cover rounded-lg" />}
              <h2 className="text-xl font-semibold mt-3">{post.title}</h2>
              <p className="text-gray-600 mt-2 line-clamp-3">{post.content}</p>
              <div className="mt-4 flex justify-between items-center">
                <Link className="text-[#2C1586] font-medium" to={`/post/${post.id}`}>
                  Ler completo
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLikePost(post.id)}
                  className="px-3 py-1 rounded-lg border border-gray-300"
                >
                  Curtir ({post.likes})
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

      <CreatePostModal
        isOpen={isCreateOpen}
        title="Criar post"
        isLoading={createMutation.loading}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={(payload) => void createMutation.mutate(payload)}
      />
    </>
  );
};

export default Feed;
