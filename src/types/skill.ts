import { IconType } from "react-icons";
import { UserResponse } from "./user";

export type Skill = {
  id: string;
  name: string;
  description: string;
  icon: IconType;
  user: UserResponse;
};
