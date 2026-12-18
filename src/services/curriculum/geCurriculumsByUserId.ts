import { api } from '../../config/axios';
import { Curriculum } from '../../types/curriculum';

export default function getCurriculumsByUserId(userId: string): Promise<Curriculum[]> {
  return api.get(`curriculums/user/${userId}`).then(
    (response) => {
      return response.data;
    },
    (error) => {
      return error;
    }
  );
}
