import { api } from '../../config/axios';
import { Recommendation } from '../../types/recommendation';

export default function getRecommendationsByUserId(userId: string): Promise<Recommendation[]> {
  return api.get(`recommendations/user/${userId}`).then(
    (response) => {
      return response.data;
    },
    (error) => {
      return error;
    }
  );
}
