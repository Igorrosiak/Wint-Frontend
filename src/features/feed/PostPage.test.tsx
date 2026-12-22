import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { ada, commentBy, grace, pageOf, postBy } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, problem, server } from "../../test/server";

const mine = postBy(ada, 1, { commentCount: 1, editedAt: "2026-12-18T10:05:00Z" });

const usePost = () => server.use(
  http.get(`${API}/posts/:id`, () => HttpResponse.json(mine)),
  http.get(`${API}/posts/:id/comments`, () => HttpResponse.json(pageOf([commentBy(grace, mine.id, 1)]))),
);

describe("PostPage", () => {
  it("shows the post with its comments open", async () => {
    usePost();
    renderRoute(`/posts/${mine.id}`);

    expect(await screen.findByText("Post 1 by Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByText(/editado/)).toBeInTheDocument();
    expect(await screen.findByText("Comment 1")).toBeInTheDocument();
  });

  it("tells when the post no longer exists", async () => {
    server.use(http.get(`${API}/posts/:id`, () => problem(404, "Post was not found")));
    renderRoute("/posts/gone");

    expect(await screen.findByText("Este post não existe mais.")).toBeInTheDocument();
  });

  it("adds a comment and counts it", async () => {
    usePost();
    server.use(http.post(`${API}/posts/:postId/comments`, () =>
      HttpResponse.json(commentBy(ada, mine.id, 2), { status: 201 })));
    renderRoute(`/posts/${mine.id}`, ada);

    await userEvent.type(await screen.findByRole("textbox", { name: "Escreva um comentário" }), "Nice");
    await userEvent.click(screen.getByRole("button", { name: "Comentar" }));

    await waitFor(() => expect(screen.getByRole("button", { expanded: true })).toHaveTextContent("2"));
  });

  it("holds comments to the API's 1000 characters", async () => {
    usePost();
    renderRoute(`/posts/${mine.id}`, ada);

    const box = await screen.findByRole("textbox", { name: "Escreva um comentário" });
    await userEvent.click(box);
    await userEvent.paste("a".repeat(1001));

    expect(screen.getByRole("button", { name: "Comentar" })).toBeDisabled();
  });

  it("asks before deleting a comment", async () => {
    server.use(
      http.get(`${API}/posts/:id`, () => HttpResponse.json(mine)),
      http.get(`${API}/posts/:id/comments`, () => HttpResponse.json(pageOf([commentBy(ada, mine.id, 1)]))),
    );
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderRoute(`/posts/${mine.id}`, ada);

    const comment = (await screen.findByText("Comment 1")).closest("li");
    await userEvent.click(within(comment as HTMLElement).getByRole("button", { name: "Mais opções do comentário" }));
    await userEvent.click(within(comment as HTMLElement).getByRole("button", { name: "Excluir" }));

    expect(confirm).toHaveBeenCalled();
    expect(screen.getByText("Comment 1")).toBeInTheDocument();
  });

  it("lets the author edit the post", async () => {
    usePost();
    server.use(http.put(`${API}/posts/:id`, async ({ request }) => {
      const { content } = (await request.json()) as { content: string };
      return HttpResponse.json({ ...mine, content });
    }));
    renderRoute(`/posts/${mine.id}`, ada);

    await userEvent.click(await screen.findByRole("button", { name: "Mais opções do post" }));
    await userEvent.click(screen.getByRole("button", { name: "Editar" }));
    const box = screen.getByRole("textbox", { name: "Editar post" });
    await userEvent.clear(box);
    await userEvent.type(box, "Fixed typo");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Fixed typo")).toBeInTheDocument();
  });

  it("deletes the post after confirming and goes back to the feed", async () => {
    usePost();
    server.use(http.delete(`${API}/posts/:id`, () => new HttpResponse(null, { status: 204 })));
    const { router } = renderRoute(`/posts/${mine.id}`, ada);

    const card = await screen.findByRole("article");
    await userEvent.click(within(card).getByRole("button", { name: "Mais opções do post" }));
    await userEvent.click(within(card).getByRole("button", { name: "Excluir" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Excluir" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/feed"));
  });
});
