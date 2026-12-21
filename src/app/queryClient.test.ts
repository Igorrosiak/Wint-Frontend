import { afterEach, describe, expect, it } from "vitest";
import { ApiError } from "../shared/api/problem";
import { sessionStore } from "../shared/api/session";
import { ada, grace, tokenFor } from "../test/fixtures";
import { createQueryClient } from "./queryClient";

describe("createQueryClient", () => {
  afterEach(() => sessionStore.signOut());

  it("keeps nothing from one account to the next", () => {
    sessionStore.signIn(tokenFor(ada));
    const client = createQueryClient();
    client.setQueryData(["conversations"], ["private"]);

    sessionStore.signOut();
    expect(client.getQueryData(["conversations"])).toBeUndefined();

    client.setQueryData(["feed"], ["as a visitor"]);
    sessionStore.signIn(tokenFor(grace));
    expect(client.getQueryData(["feed"])).toBeUndefined();
  });

  it("keeps the cache when the same person's session or details are renewed", () => {
    sessionStore.signIn(tokenFor(ada));
    const client = createQueryClient();
    client.setQueryData(["feed"], ["post"]);

    sessionStore.signIn(tokenFor(ada));
    sessionStore.updateUser({ ...ada, name: "Ada King" });

    expect(client.getQueryData(["feed"])).toEqual(["post"]);
  });

  it("retries server errors, never refusals", () => {
    const retry = createQueryClient().getDefaultOptions().queries?.retry as (count: number, error: unknown) => boolean;

    expect(retry(0, new ApiError({ status: 404 }))).toBe(false);
    expect(retry(0, new ApiError({ status: 503 }))).toBe(true);
    expect(retry(2, new TypeError("Failed to fetch"))).toBe(false);
  });
});
