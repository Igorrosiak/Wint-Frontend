import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { describe, expect, it } from "vitest";
import { sessionStore } from "../../shared/api/session";
import { renderRoute } from "../../test/render";
import { API, problem, server } from "../../test/server";

describe("SignInPage", () => {
  it("validates fields before calling the API", async () => {
    renderRoute("/login");

    await userEvent.click(await screen.findByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Informe um email válido")).toBeInTheDocument();
    expect(screen.getByText("Informe sua senha")).toBeInTheDocument();
  });

  it("signs in and opens the user's profile", async () => {
    const { router } = renderRoute("/login");

    await userEvent.type(await screen.findByLabelText("Email"), "ada@wint.dev");
    await userEvent.type(screen.getByLabelText("Senha"), "secret-123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/profile/ada"));
    expect(sessionStore.getSnapshot().status).toBe("authenticated");
  });

  it("shows the API message on invalid credentials", async () => {
    server.use(http.post(`${API}/auth/login`, () => problem(401, "Invalid email or password")));
    renderRoute("/login");

    await userEvent.type(await screen.findByLabelText("Email"), "ada@wint.dev");
    await userEvent.type(screen.getByLabelText("Senha"), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
  });
});
