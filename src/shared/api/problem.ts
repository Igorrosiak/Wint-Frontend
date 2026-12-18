/** RFC 9457 Problem Details as returned by the API. */
export type ProblemDetails = {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  errors?: Record<string, string>;
};

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(problem: ProblemDetails) {
    super(problem.detail ?? problem.title ?? `Request failed with status ${problem.status}`);
    this.name = "ApiError";
    this.status = problem.status;
    this.fieldErrors = problem.errors ?? {};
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

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return "Algo deu errado. Tente novamente em instantes.";
}
