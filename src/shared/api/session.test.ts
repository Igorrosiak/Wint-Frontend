import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { ada, tokenFor } from "../../test/fixtures";
import { API, problem, server } from "../../test/server";
import { sessionStore } from "./session";

describe("sessionStore.refresh", () => {
  it("shares one request between concurrent callers", async () => {
    let calls = 0;
    server.use(http.post(`${API}/auth/refresh`, () => {
      calls += 1;
      return HttpResponse.json(tokenFor(ada));
    }));

    const results = await Promise.all([sessionStore.refresh(), sessionStore.refresh(), sessionStore.refresh()]);

    expect(results).toEqual([true, true, true]);
    expect(calls).toBe(1);
    expect(sessionStore.getAccessToken()).toBe("token-ada");
    expect(sessionStore.getSnapshot()).toEqual({ status: "authenticated", user: ada });
  });

  it("proves the request comes from our origin with the CSRF token", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123";
    let header: string | null = null;
    server.use(http.post(`${API}/auth/refresh`, ({ request }) => {
      header = request.headers.get("X-XSRF-TOKEN");
      return HttpResponse.json(tokenFor(ada));
    }));

    await sessionStore.refresh();

    expect(header).toBe("csrf-123");
    document.cookie = "XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  });

  it("signs out when the refresh cookie is rejected", async () => {
    sessionStore.signIn(tokenFor(ada));
    server.use(http.post(`${API}/auth/refresh`, () => problem(401, "Refresh token expired")));

    await expect(sessionStore.refresh()).resolves.toBe(false);
    expect(sessionStore.getSnapshot()).toEqual({ status: "anonymous" });
    expect(sessionStore.getAccessToken()).toBeNull();
  });

  it("signs out on network failure", async () => {
    server.use(http.post(`${API}/auth/refresh`, () => HttpResponse.error()));

    await expect(sessionStore.refresh()).resolves.toBe(false);
    expect(sessionStore.getSnapshot().status).toBe("anonymous");
  });

  it("only updates the user of an authenticated session", () => {
    sessionStore.signOut();
    sessionStore.updateUser(ada);
    expect(sessionStore.getSnapshot().status).toBe("anonymous");

    sessionStore.signIn(tokenFor(ada));
    sessionStore.updateUser({ ...ada, name: "Ada King" });
    expect(sessionStore.getSnapshot()).toMatchObject({ user: { name: "Ada King" } });
  });
});
