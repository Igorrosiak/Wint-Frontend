import { api } from "../../config/axios";
import { Post } from "../../types/post";

export default function likePost(postId: string): Promise<Post> {
  return api.post(`post/${postId}/like`).then((response) => response.data);
}
