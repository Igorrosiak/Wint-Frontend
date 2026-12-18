import { api } from "../../config/axios";
import { Post, PostPayload } from "../../types/post";

export default function postPost(body: PostPayload): Promise<Post> {
  return api.post("post", body).then((response) => response.data);
}
