import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import type { GitHubOverview } from "../../shared/api/types";
import { ada, grace, profileOf } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, server } from "../../test/server";

const overview: GitHubOverview = {
  login: "ada", name: "Ada Lovelace", profileUrl: "https://github.com/ada", publicRepos: 12, followers: 1,
  languages: [{ name: "Java", repositories: 3 }, { name: "TypeScript", repositories: 1 }],
  repositories: [{
    name: "analytical-engine", description: "Notes, in code", url: "https://github.com/ada/analytical-engine",
    language: "Java", stars: 42, forks: 1, pushedAt: "2026-12-01T10:00:00Z",
  }],
  fetchedAt: new Date().toISOString(),
};

const missing = () =>
  HttpResponse.json({ status: 404, detail: "GitHub has no such account", code: "github.missing" }, { status: 404 });

describe("GitHub on the profile", () => {
  it("shows the most starred repositories and the languages", async () => {
    server.use(http.get(`${API}/users/:id/github`, () => HttpResponse.json(overview)));
    renderRoute("/profile/ada");

    const section = await screen.findByRole("region", { name: "No GitHub" });
    expect(await within(section).findByRole("link", { name: "analytical-engine" }))
      .toHaveAttribute("href", "https://github.com/ada/analytical-engine");
    expect(within(section).getByLabelText("42 estrelas")).toBeInTheDocument();
    expect(within(section).getByText("12 repositórios públicos · 1 seguidor")).toBeInTheDocument();
    expect(within(within(section).getByRole("list", { name: "Linguagens mais usadas" })).getByText("Java")).toHaveTextContent("Java 75%");
    expect(within(section).getByRole("link", { name: /@ada/ })).toHaveAttribute("href", "https://github.com/ada");
  });

  it("is hidden from visitors when the linked account does not exist", async () => {
    server.use(
      http.get(`${API}/users/grace`, () => HttpResponse.json(profileOf(grace))),
      http.get(`${API}/users/:id/github`, missing),
    );
    renderRoute("/profile/grace");

    expect(await screen.findByRole("region", { name: "Posts" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "No GitHub" })).not.toBeInTheDocument();
  });

  it("tells the owner when GitHub does not know the linked account", async () => {
    server.use(http.get(`${API}/users/:id/github`, missing));
    renderRoute("/profile/ada", ada);

    expect(await screen.findByText(/Não encontramos a conta do GitHub do seu perfil/)).toBeInTheDocument();
  });

  it("tells the owner when GitHub is unavailable", async () => {
    server.use(http.get(`${API}/users/:id/github`, () =>
      HttpResponse.json({ status: 503, code: "github.unavailable" }, { status: 503 })));
    renderRoute("/profile/ada", ada);

    expect(await screen.findByText(/Não foi possível carregar os dados do GitHub/)).toBeInTheDocument();
  });

  it("is not requested when the profile links no GitHub", async () => {
    let requested = false;
    server.use(
      http.get(`${API}/users/ada`, () => HttpResponse.json({ ...profileOf(ada), links: { ...ada.links, github: null } })),
      http.get(`${API}/users/:id/github`, () => {
        requested = true;
        return HttpResponse.json(overview);
      }),
    );
    renderRoute("/profile/ada");

    expect(await screen.findByRole("region", { name: "Posts" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "No GitHub" })).not.toBeInTheDocument();
    expect(requested).toBe(false);
  });
});
