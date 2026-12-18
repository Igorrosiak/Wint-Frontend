import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { describe, expect, it } from "vitest";
import { renderRoute } from "../../test/render";
import { API, problem, server } from "../../test/server";

async function fillForm() {
  await userEvent.type(await screen.findByLabelText("Nome"), "Ada Lovelace");
  await userEvent.type(screen.getByLabelText("Username"), "ada");
  await userEvent.type(screen.getByLabelText("Email"), "ada@wint.dev");
  await userEvent.type(screen.getByLabelText("Senha"), "secret-123");
  await userEvent.click(screen.getByRole("button", { name: "Criar conta" }));
}

describe("SignUpPage", () => {
  it("creates the account, signs in and opens the profile", async () => {
    const { router } = renderRoute("/signup");

    await fillForm();

    await waitFor(() => expect(router.state.location.pathname).toBe("/profile/ada"));
  });

  it("shows server field errors next to the field", async () => {
    server.use(
      http.post(`${API}/users`, () => problem(400, "The request has invalid fields", { username: "is reserved" })),
    );
    renderRoute("/signup");

    await fillForm();

    expect(await screen.findByText("is reserved")).toBeInTheDocument();
    expect(screen.getByLabelText("Username")).toHaveAttribute("aria-invalid", "true");
  });

  it("rejects short passwords on the client", async () => {
    renderRoute("/signup");

    await userEvent.type(await screen.findByLabelText("Senha"), "short");
    await userEvent.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(await screen.findByText("A senha precisa de ao menos 8 caracteres")).toBeInTheDocument();
  });
});
