import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { sessionStore } from "../shared/api/session";
import { ada } from "../test/fixtures";
import { renderRoute } from "../test/render";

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
    expect(await screen.findByText("404")).toBeInTheDocument();
  });

  it("signs out from the header", async () => {
    const { router } = renderRoute("/profile/ada", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Sair" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(sessionStore.getSnapshot().status).toBe("anonymous");
  });
});
