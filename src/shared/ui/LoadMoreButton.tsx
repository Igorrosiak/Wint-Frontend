type Query = { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => Promise<unknown> };

/** Next page of a list, on demand: also what keyboard users have instead of infinite scroll. */
export function LoadMoreButton({ query, label = "Carregar mais" }: { query: Query; label?: string }) {
  if (!query.hasNextPage) return null;
  return (
    <button type="button" onClick={() => void query.fetchNextPage()} disabled={query.isFetchingNextPage}
      className="mx-auto mt-3 block rounded-full px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-60">
      {query.isFetchingNextPage ? "Carregando..." : label}
    </button>
  );
}
