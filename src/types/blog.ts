import { UserResponse } from "./user";

export type Blog = {
  id: string;
  name: string;
  description: string;
  content: string;
  date: string;
  image: string;
  user: UserResponse;
};
