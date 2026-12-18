import { UserResponse } from "./user";

export type Curriculum = {
  id: string;
  name: string;
  tag: string;
  image: string;
  user: UserResponse;
};
