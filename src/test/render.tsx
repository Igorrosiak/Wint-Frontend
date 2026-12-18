import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { routes } from "../app/router";
import { sessionStore } from "../shared/api/session";
import type { UserAccount } from "../shared/api/types";
import { tokenFor } from "./fixtures";

/** Renders the real route table at `path`, optionally signed in as `user`. */
export function renderRoute(path: string, user?: UserAccount) {
  if (user) {
    sessionStore.signIn(tokenFor(user));
  } else {
    sessionStore.signOut();
  }
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router };
}
