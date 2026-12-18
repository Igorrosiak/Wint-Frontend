import { useQuery } from "@tanstack/react-query";
import { api } from "../../shared/api/client";
import { unwrap } from "../../shared/api/problem";
import type { BlogPost } from "../../shared/api/types";

export function useBlogPost(id: string) {
  return useQuery({
    queryKey: ["blogs", id],
    queryFn: async () => unwrap(await api.GET("/api/v1/blogs/{id}", { params: { path: { id } } })) as BlogPost,
  });
}
