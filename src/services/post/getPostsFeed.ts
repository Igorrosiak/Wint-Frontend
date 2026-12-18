import { api } from "../../config/axios";
import { Post } from "../../types/post";

export default function getPostsFeed(): Promise<Post[]> {
  return api.get("posts/feed").then((response) => response.data);
}
