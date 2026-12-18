import { api } from "../../config/axios";
import { Post } from "../../types/post";

export default function getPosts(): Promise<Post[]> {
  return api.get("posts").then((response) => response.data);
}
