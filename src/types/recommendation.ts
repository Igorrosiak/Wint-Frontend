import { UserResponse } from "./user";

export type Recommendation = {
  id: string;
  description: string;
  relationship: string;
  user: UserResponse;
  userWhoRecommended: string;
};
