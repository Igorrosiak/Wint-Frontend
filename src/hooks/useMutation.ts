import { useState } from "react";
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
      message: response?.data?.message || "Erro inesperado ao salvar dados.",
      status: response?.status,
    };
  }

  return { message: "Erro inesperado ao salvar dados." };
};

export default function useMutation<TPayload, TResult>(
  mutationFn: (payload: TPayload) => Promise<TResult>,
  onSuccess?: (data: TResult) => void
) {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ApiError>();

  const mutate = async (payload: TPayload): Promise<TResult | undefined> => {
    try {
      setLoading(true);
      setError(undefined);
      const result = await mutationFn(payload);
      onSuccess?.(result);
      return result;
    } catch (err) {
      setError(mapError(err));
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  return { mutate, loading, error };
}
