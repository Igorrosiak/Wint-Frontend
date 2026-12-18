import { api } from "../../config/axios";

export default function deletePost(postId: string): Promise<void> {
  return api.delete(`post/${postId}`).then(() => undefined);
}
