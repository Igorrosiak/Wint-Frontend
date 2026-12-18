import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { ada, grace, profileOf, tokenFor } from "../../test/fixtures";
import { API, problem, server } from "../../test/server";
import { api } from "./client";
import { sessionStore } from "./session";

describe("api client", () => {
  beforeEach(() => sessionStore.signOut());

  it("sends the access token as a bearer header", async () => {
    let authorization: string | null = null;
    server.use(http.get(`${API}/users/me`, ({ request }) => {
      authorization = request.headers.get("Authorization");
      return HttpResponse.json(ada);
    }));
    sessionStore.signIn(tokenFor(ada));

    await api.GET("/api/v1/users/me");

    expect(authorization).toBe("Bearer token-ada");
  });

  it("refreshes an expired access token once and retries the request", async () => {
    sessionStore.signIn(tokenFor(ada));
    server.use(
      http.post(`${API}/auth/refresh`, () => HttpResponse.json(tokenFor(grace))),
      http.put(`${API}/users/me`, async ({ request }) => {
        if (request.headers.get("Authorization") !== "Bearer token-grace") {
          return problem(401, "Expired");
        }
        return HttpResponse.json({ ...grace, ...((await request.json()) as object) });
      }),
    );

    const { data, response } = await api.PUT("/api/v1/users/me", { body: { name: "Renamed" } });

    expect(response.status).toBe(200);
    expect(data?.name).toBe("Renamed");
  });

  it("does not try to refresh for anonymous visitors", async () => {
    let refreshed = false;
    server.use(
      http.post(`${API}/auth/refresh`, () => {
        refreshed = true;
        return problem(401, "Missing");
      }),
      http.get(`${API}/users/ada`, () => problem(401, "Nope")),
    );

    const { response } = await api.GET("/api/v1/users/{username}", { params: { path: { username: "ada" } } });

    expect(response.status).toBe(401);
    expect(refreshed).toBe(false);
  });

  it("returns public data without a session", async () => {
    const { data } = await api.GET("/api/v1/users/{username}", { params: { path: { username: "ada" } } });
    expect(data).toEqual(profileOf(ada));
  });
});
