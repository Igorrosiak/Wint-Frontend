import { api } from "../../config/axios";
import { Post } from "../../types/post";

export default function getPostsByUserId(userId: string): Promise<Post[]> {
  return api.get(`posts/user/${userId}`).then((response) => response.data);
}
