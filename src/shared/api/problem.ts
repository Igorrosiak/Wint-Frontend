import { formatDate } from "../lib/format";

/** RFC 9457 Problem Details as returned by the API. */
export type ProblemDetails = {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  errors?: Record<string, string>;
  /** Stable error code (e.g. "github.not-linked") for clients that react to a specific error. */
  code?: string;
  /** With "account.suspended": when it ends; absent when it has no end. */
  suspendedUntil?: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;
  readonly code: string | undefined;
  readonly suspendedUntil: string | undefined;

  constructor(problem: ProblemDetails) {
    super(problem.detail ?? problem.title ?? `Request failed with status ${problem.status}`);
    this.name = "ApiError";
    this.status = problem.status;
    this.fieldErrors = problem.errors ?? {};
    this.code = problem.code;
    this.suspendedUntil = problem.suspendedUntil;
  }
}

type FetchResult<T> = { data?: T; error?: unknown; response: Response };

/** Returns the response body, or throws an ApiError built from the Problem Details. */
export function unwrap<T>({ data, error, response }: FetchResult<T>): T {
  if (response.ok) {
    return data as T;
  }
  const problem = (typeof error === "object" && error !== null ? error : {}) as Partial<ProblemDetails>;
  throw new ApiError({ ...problem, status: response.status });
}

const messagesByStatus: Record<number, string> = {
  413: "O arquivo é grande demais (máximo de 5 MB).",
  429: "Muitas tentativas seguidas. Aguarde um pouco e tente de novo.",
};

/** A message for the user, in Portuguese. Server errors never leak technical details. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status >= 500) {
      return "O servidor não conseguiu responder. Tente novamente em instantes.";
    }
    if (error.code === "account.suspended") {
      const end = error.suspendedUntil ? ` até ${formatDate(error.suspendedUntil)}` : "";
      return `Sua conta está suspensa${end} por violar as regras da Wint.`;
    }
    return messagesByStatus[error.status] ?? error.message;
  }
  return "Algo deu errado. Verifique sua conexão e tente novamente.";
}
