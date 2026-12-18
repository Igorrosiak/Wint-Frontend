import { api } from '../../config/axios';
import { Skill } from '../../types/skill';

export default function getSkillsByUserId(userId: string): Promise<Skill[]> {
  return api.get(`skills/user/${userId}`).then(
    (response) => {
      return response.data;
    },
    (error) => {
      return error;
    }
  );
}
