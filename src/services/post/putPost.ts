import { api } from "../../config/axios";
import { Post, PostPayload } from "../../types/post";

interface PutPostPayload {
  id: string;
  data: PostPayload;
}

export default function putPost({ id, data }: PutPostPayload): Promise<Post> {
  return api.put(`post/${id}`, data).then((response) => response.data);
}
