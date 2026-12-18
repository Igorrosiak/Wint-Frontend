import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { sessionStore } from "../shared/api/session";
import { ada } from "../test/fixtures";
import { renderRoute } from "../test/render";

describe("app routes", () => {
  it("sends visitors from the home page to sign in", async () => {
    const { router } = renderRoute("/");
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
  });

  it("sends signed-in users from the home page to their profile", async () => {
    const { router } = renderRoute("/", ada);
    await waitFor(() => expect(router.state.location.pathname).toBe("/profile/ada"));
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
