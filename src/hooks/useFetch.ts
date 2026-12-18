import { DependencyList, useCallback, useEffect, useState } from "react";
import { ApiError } from "../types/api";

const mapError = (error: unknown): ApiError => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { status?: number; data?: { message?: string } } }).response === "object"
  ) {
    const response = (error as { response?: { status?: number; data?: { message?: string } } }).response;
    return {
      message: response?.data?.message || "Erro inesperado ao buscar dados.",
      status: response?.status,
    };
  }

  return { message: "Erro inesperado ao buscar dados." };
};

export default function useFetch<T>(fetcher: () => Promise<T>, dependencies: DependencyList = []) {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<ApiError>();

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(undefined);
      const response = await fetcher();
      setData(response);
    } catch (err) {
      setError(mapError(err));
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    void refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  return { data, setData, loading, error, refetch };
}
