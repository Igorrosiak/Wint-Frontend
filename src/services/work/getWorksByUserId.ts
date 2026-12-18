import { api } from '../../config/axios';
import { Work } from '../../types/work';

export default function getWorksByUserId(userId: string): Promise<Work[]> {
  return api.get(`works/user/${userId}`).then(
    (response) => {
      return response.data;
    },
    (error) => {
      return error;
    }
  );
}
