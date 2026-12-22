import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { describe, expect, it } from "vitest";
import { sessionStore } from "../shared/api/session";
import { toastStore } from "../shared/ui/toast";
import { ada } from "../test/fixtures";
import { renderRoute } from "../test/render";
import { API, problem, server } from "../test/server";

describe("app routes", () => {
  it("opens the feed from the home page", async () => {
    const { router } = renderRoute("/");
    await waitFor(() => expect(router.state.location.pathname).toBe("/feed"));
  });

  it("finds people from the header search", async () => {
    const { router } = renderRoute("/feed", ada);

    await userEvent.type(await screen.findByRole("combobox", { name: "Buscar pessoas" }), "gra");
    expect(await screen.findByRole("option", { name: /Grace Hopper/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");

    await waitFor(() => expect(router.state.location.pathname).toBe("/profile/grace"));
  });

  it("shows a 404 page for unknown routes", async () => {
    renderRoute("/does/not/exist");
    expect(await screen.findByRole("heading", { name: "Esta página não existe." })).toBeInTheDocument();
  });

  it("signs out from the header", async () => {
    const { router } = renderRoute("/profile/ada", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Sair" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(sessionStore.getSnapshot().status).toBe("anonymous");
  });

  it("stays signed in, and says so, when the API cannot end the session", async () => {
    server.use(http.post(`${API}/auth/logout`, () => problem(503, "Unavailable")));
    renderRoute("/profile/ada", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Sair" }));

    await waitFor(() => expect(toastStore.getSnapshot()).toContainEqual(expect.objectContaining({ tone: "error" })));
    expect(sessionStore.getSnapshot().status).toBe("authenticated");
  });

  it("asks visitors to sign in, then opens the page they wanted", async () => {
    const { router } = renderRoute("/settings/blocked");

    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    await userEvent.type(await screen.findByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Senha"), "correct-horse");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/settings/blocked"));
  });

  it("names the browser tab after the page", async () => {
    renderRoute("/profile/ada");
    await waitFor(() => expect(document.title).toBe("Ada Lovelace (@ada) · Wint"));
  });

  it("lets keyboard users skip to the content", async () => {
    renderRoute("/feed");
    expect(await screen.findByRole("link", { name: "Ir para o conteúdo" })).toHaveAttribute("href", "#content");
  });
});
