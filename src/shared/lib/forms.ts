import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError, errorMessage } from "../api/problem";

/** Maps Problem Details field errors onto the form; returns the message for the form banner. */
export function applyServerErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): string {
  if (error instanceof ApiError) {
    Object.entries(error.fieldErrors).forEach(([field, message]) => {
      setError(field as Path<T>, { message });
    });
  }
  return errorMessage(error);
}
