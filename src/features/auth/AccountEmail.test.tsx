import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { sessionStore } from "../../shared/api/session";
import { ada } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, problem, server } from "../../test/server";

/** Records the JSON bodies a POST endpoint receives, answering with `status`. */
function capture(path: string, status: number) {
  const bodies: unknown[] = [];
  server.use(http.post(`${API}${path}`, async ({ request }) => {
    bodies.push(await request.json());
    return new HttpResponse(null, { status });
  }));
  return bodies;
}

describe("forgotten password", () => {
  it("is reachable from the sign-in page and never says whether the account exists", async () => {
    const bodies = capture("/auth/password-reset", 202);
    renderRoute("/login");

    await userEvent.click(await screen.findByRole("link", { name: "Esqueceu a senha?" }));
    // The sign-in page has an "Email" field too: wait for the new page before typing.
    const send = await screen.findByRole("button", { name: "Enviar link" });
    await userEvent.type(screen.getByLabelText("Email"), "ada@wint.dev");
    await userEvent.click(send);

    expect(await screen.findByRole("status")).toHaveTextContent("Se houver uma conta com ada@wint.dev");
    expect(bodies).toEqual([{ email: "ada@wint.dev" }]);
  });

  it("sets the new password with the link's token, then drops the token from the address bar", async () => {
    const bodies = capture("/auth/password-reset/confirm", 204);
    const { router } = renderRoute("/reset-password#token=abc123", ada);

    await userEvent.type(await screen.findByLabelText("Nova senha"), "new-secret-1");
    await userEvent.type(screen.getByLabelText("Repita a nova senha"), "new-secret-2");
    await userEvent.click(screen.getByRole("button", { name: "Salvar nova senha" }));
    expect(await screen.findByText("As senhas não conferem")).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText("Repita a nova senha"));
    await userEvent.type(screen.getByLabelText("Repita a nova senha"), "new-secret-1");
    await userEvent.click(screen.getByRole("button", { name: "Salvar nova senha" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Entrar com a nova senha");
    expect(bodies).toEqual([{ token: "abc123", newPassword: "new-secret-1" }]);
    expect(router.state.location.hash).toBe("");
    expect(sessionStore.getSnapshot().status).toBe("anonymous");
  });

  it("explains an expired link and offers a new one", async () => {
    server.use(http.post(`${API}/auth/password-reset/confirm`, () => problem(422, "Este link é inválido ou expirou")));
    renderRoute("/reset-password#token=old");

    await userEvent.type(await screen.findByLabelText("Nova senha"), "new-secret-1");
    await userEvent.type(screen.getByLabelText("Repita a nova senha"), "new-secret-1");
    await userEvent.click(screen.getByRole("button", { name: "Salvar nova senha" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Este link é inválido ou expirou");
    expect(screen.getByRole("link", { name: "Pedir um novo link" })).toHaveAttribute("href", "/forgot-password");
  });

  it("rejects a link without a token", async () => {
    renderRoute("/reset-password");

    expect(await screen.findByText("Link inválido")).toBeInTheDocument();
  });
});

describe("email verification", () => {
  it("confirms the address once and unlocks posting in the open session", async () => {
    const bodies = capture("/auth/email-verification/confirm", 204);
    renderRoute("/verify-email#token=xyz", { ...ada, emailVerified: false });

    expect(await screen.findByText("E-mail confirmado!")).toBeInTheDocument();
    expect(bodies).toEqual([{ token: "xyz" }]);
    const session = sessionStore.getSnapshot();
    expect(session.status === "authenticated" && session.user.emailVerified).toBe(true);
  });

  it("shows why a link did not work", async () => {
    server.use(http.post(`${API}/auth/email-verification/confirm`,
      () => problem(422, "Este link é inválido ou expirou")));
    renderRoute("/verify-email#token=used");

    expect(await screen.findByText("Este link é inválido ou expirou")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Entre na sua conta para pedir um novo link.");
  });

  it("reminds unverified users, lets them ask for a new link and hides the composer", async () => {
    const bodies: string[] = [];
    server.use(http.post(`${API}/users/me/email-verification`, ({ request }) => {
      bodies.push(request.method);
      return new HttpResponse(null, { status: 202 });
    }));
    renderRoute("/feed", { ...ada, emailVerified: false });

    const banner = await screen.findByRole("region", { name: "Confirmação de e-mail" });
    expect(banner).toHaveTextContent("ada@wint.dev");
    expect(await screen.findByText(/Confirme seu e-mail para publicar/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Escreva um post")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Reenviar link" }));

    expect(await screen.findByText("Enviamos um novo link. Confira seu e-mail.")).toBeInTheDocument();
    await waitFor(() => expect(bodies).toEqual(["POST"]));
  });

  it("is not shown to verified users", async () => {
    renderRoute("/feed", ada);

    expect(await screen.findByLabelText("Escreva um post")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Confirmação de e-mail" })).not.toBeInTheDocument();
  });
});
