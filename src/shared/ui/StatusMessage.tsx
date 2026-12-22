import { errorMessage } from "../api/problem";

type StatusMessageProps = { loading?: boolean; error?: unknown; empty?: boolean; emptyText?: string };

/** Uniform loading / error / empty states for data-driven sections. */
export function StatusMessage({ loading, error, empty, emptyText = "Nada por aqui ainda." }: StatusMessageProps) {
  if (loading) {
    return <p className="text-gray-500">Carregando...</p>;
  }
  if (error) {
    return (
      <p role="alert" className="text-red-700">
        {errorMessage(error)}
      </p>
    );
  }
  if (empty) {
    return <p className="text-gray-500">{emptyText}</p>;
  }
  return null;
}
