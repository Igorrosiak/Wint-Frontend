import { api } from '../../config/axios';
import { Blog } from '../../types/blog';

export default function getBlogsByUserId(userId: string): Promise<Blog[]> {
  return api.get(`blogs/user/${userId}`).then(
    (response) => {
      return response.data;
    },
    (error) => {
      return error;
    }
  );
}
