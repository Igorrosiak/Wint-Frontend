export type ApiError = {
  message: string;
  status?: number;
};

export type AsyncState<T> = {
  data?: T;
  loading: boolean;
  error?: ApiError;
};
