import { UserResponse } from "./user";

export type Post = {
  id: string;
  title: string;
  content: string;
  image?: string;
  likes: number;
  commentsCount: number;
  createdAt: string;
  user: UserResponse;
  isLiked?: boolean;
};

export type PostPayload = {
  title: string;
  content: string;
  image?: string;
};