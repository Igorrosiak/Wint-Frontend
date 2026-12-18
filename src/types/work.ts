import { UserResponse } from "./user";

export type Work = {
  id: string;
  role: string;
  localization: string;
  startDate: string;
  endDate: string;
  tags: string[];
  occupations: string[];
  user: UserResponse;
};
