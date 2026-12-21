import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "../../shared/api/client";
import { unwrap } from "../../shared/api/problem";

export const MIN_QUERY_LENGTH = 2;

export function useUserSearch(query: string) {
  const term = query.trim();
  return useQuery({
    queryKey: ["search", "users", term],
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/users", { params: { query: { q: term, page: 0, size: 6 } } })).content,
    enabled: term.length >= MIN_QUERY_LENGTH,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
