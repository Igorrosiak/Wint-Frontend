import { api } from "../../config/axios";
import { Post } from "../../types/post";

export default function getPostById(postId: string): Promise<Post> {
  return api.get(`posts/${postId}`).then((response) => response.data);
}
