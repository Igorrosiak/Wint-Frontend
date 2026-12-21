import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { sessionStore } from "../../shared/api/session";
import { ada, commentBy, pageOf, postBy } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, server } from "../../test/server";

const problem = (status: number, body: object) =>
  HttpResponse.json({ status, ...body }, { status, headers: { "Content-Type": "application/problem+json" } });

describe("account settings", () => {
  it("deactivates after the password, then signs out with a way back", async () => {
    const bodies: unknown[] = [];
    server.use(http.post(`${API}/users/me/deactivation`, async ({ request }) => {
      bodies.push(await request.json());
      return new HttpResponse(null, { status: 204 });
    }));
    const { router } = renderRoute("/settings/account", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Desativar conta" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("button", { name: "Desativar" })).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText("Confirme sua senha"), "my-password");
    await userEvent.click(within(dialog).getByRole("button", { name: "Desativar" }));

    expect(await screen.findByText(/Para voltar, é só entrar de novo/)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
    await waitFor(() => expect(sessionStore.getSnapshot().status).toBe("anonymous"));
    expect(bodies).toEqual([{ password: "my-password" }]);
  });

  it("schedules the deletion and says until when it can be undone", async () => {
    server.use(http.post(`${API}/users/me/deletion`, () =>
      HttpResponse.json({ dueAt: "2027-01-04T15:00:00Z" }, { status: 202 })));
    renderRoute("/settings/account", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Excluir conta" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByLabelText(/não dá para desfazer/));
    await userEvent.type(within(dialog).getByLabelText("Confirme sua senha"), "my-password");
    await userEvent.click(within(dialog).getByRole("button", { name: "Excluir minha conta" }));

    expect(await screen.findByRole("status")).toHaveTextContent("será excluída em 4 de janeiro de 2027");
    await waitFor(() => expect(sessionStore.getSnapshot().status).toBe("anonymous"));
  });

  it("deletes only once the person accepts it, and stays put on a wrong password", async () => {
    server.use(http.post(`${API}/users/me/deletion`, () => problem(422, { detail: "Senha incorreta" })));
    const { router } = renderRoute("/settings/account", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Excluir conta" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("Confirme sua senha"), "wrong");
    const confirm = within(dialog).getByRole("button", { name: "Excluir minha conta" });
    expect(confirm).toBeDisabled();
    await userEvent.click(within(dialog).getByLabelText(/não dá para desfazer/));
    await userEvent.click(confirm);

    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Senha incorreta");
    expect(router.state.location.pathname).toBe("/settings/account");
    expect(sessionStore.getSnapshot().status).toBe("authenticated");
  });
});

describe("restricted accounts and content", () => {
  it("tells a suspended person until when", async () => {
    server.use(http.post(`${API}/auth/login`, () =>
      problem(403, { code: "account.suspended", suspendedUntil: "2027-01-15T15:00:00Z" })));
    renderRoute("/login");

    await userEvent.type(await screen.findByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Senha"), "my-password");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("suspensa até 15 de janeiro de 2027");
  });

  it("marks the author's own post and comment while under review", async () => {
    const post = postBy(ada, 1, { underReview: true });
    server.use(
      http.get(`${API}/posts/:id`, () => HttpResponse.json(post)),
      http.get(`${API}/posts/:id/comments`, () => HttpResponse.json(pageOf([{ ...commentBy(ada, post.id, 1), underReview: true }]))),
    );
    renderRoute(`/posts/${post.id}`, ada);

    await waitFor(() => expect(screen.getAllByText(/Em análise pela moderação/)).toHaveLength(2));
  });
});
