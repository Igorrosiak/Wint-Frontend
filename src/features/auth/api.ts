import { api } from "../../shared/api/client";
import { csrfHeaders } from "../../shared/api/csrf";
import { unwrap } from "../../shared/api/problem";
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

export async function logout(): Promise<void> {
  await api.POST("/api/v1/auth/logout", { headers: csrfHeaders() });
  sessionStore.signOut();
}
