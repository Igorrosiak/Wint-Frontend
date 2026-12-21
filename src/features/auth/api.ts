import { api } from "../../shared/api/client";
import { csrfHeaders } from "../../shared/api/csrf";
import { ApiError, unwrap } from "../../shared/api/problem";
import { sessionStore } from "../../shared/api/session";
import type { LoginInput, RegisterInput, TokenResponse } from "../../shared/api/types";

export async function login(credentials: LoginInput): Promise<TokenResponse> {
  const session = unwrap(await api.POST("/api/v1/auth/login", { body: credentials })) as TokenResponse;
  sessionStore.signIn(session);
  return session;
}

export async function register(input: RegisterInput): Promise<TokenResponse> {
  unwrap(await api.POST("/api/v1/users", { body: input }));
  return login({ email: input.email, password: input.password });
}

/** The API answers the same whether or not the address has an account. */
export async function requestPasswordReset(email: string): Promise<void> {
  unwrap(await api.POST("/api/v1/auth/password-reset", { body: { email } }));
}

/** Every session of the account ends, this one included. */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  unwrap(await api.POST("/api/v1/auth/password-reset/confirm", { body: { token, newPassword } }));
  sessionStore.signOut();
}

export async function verifyEmail(token: string): Promise<void> {
  unwrap(await api.POST("/api/v1/auth/email-verification/confirm", { body: { token } }));
  const session = sessionStore.getSnapshot();
  if (session.status === "authenticated") {
    sessionStore.updateUser({ ...session.user, emailVerified: true });
  }
}

export async function resendVerification(): Promise<void> {
  unwrap(await api.POST("/api/v1/users/me/email-verification"));
}

/**
 * Throws, still signed in, when the API could not end the session: the cookie would bring it back
 * on the next visit. A refusal (4xx) means the cookie is no longer worth anything.
 */
export async function logout(): Promise<void> {
  const { response } = await api.POST("/api/v1/auth/logout", { headers: csrfHeaders() });
  if (response.status >= 500) throw new ApiError({ status: response.status });
  sessionStore.signOut();
}
