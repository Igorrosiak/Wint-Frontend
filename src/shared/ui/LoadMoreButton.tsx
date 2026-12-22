type Query = { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => Promise<unknown> };

/** Next page of a list, on demand: also what keyboard users have instead of infinite scroll. */
export function LoadMoreButton({ query, label = "Carregar mais" }: { query: Query; label?: string }) {
  if (!query.hasNextPage) return null;
  return (
    <button type="button" onClick={() => void query.fetchNextPage()} disabled={query.isFetchingNextPage}
      className="mx-auto mt-3 block min-h-11 rounded-full border border-gray-300 bg-white px-5 text-sm font-semibold text-brand-700 hover:border-brand-300 disabled:opacity-60">
      {query.isFetchingNextPage ? "Carregando..." : label}
    </button>
  );
}
