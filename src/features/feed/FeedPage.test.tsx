import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { liveEvents } from "../../shared/api/live";
import { ada, grace, pageOf, postBy, postId } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, problem, server } from "../../test/server";

const article = (text: string) => screen.findByRole("article", { name: text });

describe("FeedPage", () => {
  it("shows visitors the explore feed and an invitation to sign in", async () => {
    renderRoute("/feed");

    expect(await screen.findByText("Post 2 by Grace Hopper")).toBeInTheDocument();
    expect(screen.getByText("Post 1 by Ada Lovelace")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Escreva um post" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Curtir" })[0]).toBeDisabled();
    expect(screen.getByText("Faça parte da Wint")).toBeInTheDocument();
  });

  it("shows signed-in people the posts of who they follow, and explore on its tab", async () => {
    renderRoute("/feed", ada);

    expect(await screen.findByText("Post 2 by Grace Hopper")).toBeInTheDocument();
    expect(screen.queryByText("Post 1 by Ada Lovelace")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: "Explorar" }));
    expect(await screen.findByText("Post 1 by Ada Lovelace")).toBeInTheDocument();
  });

  it("invites to explore when the feed is empty", async () => {
    server.use(http.get(`${API}/feed`, () => HttpResponse.json(pageOf([]))));
    renderRoute("/feed", ada);

    expect(await screen.findByText("Seu feed está vazio.")).toBeInTheDocument();
  });

  it("loads the next page with the cursor of the last one", async () => {
    const cursors: (string | null)[] = [];
    server.use(http.get(`${API}/posts`, ({ request }) => {
      const params = new URL(request.url).searchParams;
      const cursor = params.get("cursor");
      if (params.get("limit") !== "1") cursors.push(cursor); // limit=1 is the "new posts" check
      return HttpResponse.json(cursor
        ? pageOf([postBy(ada, 1)])
        : pageOf([postBy(grace, 3), postBy(grace, 2)], "next-page"));
    }));
    renderRoute("/feed");

    await userEvent.click(await screen.findByRole("button", { name: "Carregar mais" }));

    expect(await screen.findByText("Post 1 by Ada Lovelace")).toBeInTheDocument();
    expect(cursors).toEqual([null, "next-page"]);
    expect(screen.getByText("Você chegou ao fim.")).toBeInTheDocument();
  });

  it("publishes a post and shows it at the top", async () => {
    let sent: unknown;
    server.use(http.post(`${API}/posts`, async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json(postBy(ada, 9, { content: "Hello, Wint!" }), { status: 201 });
    }));
    renderRoute("/feed", ada);

    await userEvent.type(await screen.findByRole("textbox", { name: "Escreva um post" }), "  Hello, Wint!  ");
    await userEvent.click(screen.getByRole("button", { name: "Publicar" }));

    expect(await screen.findByText("Hello, Wint!")).toBeInTheDocument();
    expect(sent).toEqual({ content: "Hello, Wint!" });
    expect(screen.getByRole("textbox", { name: "Escreva um post" })).toHaveValue("");
  });

  it("likes optimistically and rolls back when the API refuses", async () => {
    server.use(http.put(`${API}/posts/:id/like`, () => problem(500, "boom")));
    renderRoute("/feed", ada);

    const post = await article("Grace Hopper");
    await userEvent.click(within(post).getByRole("button", { name: "Curtir" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/servidor/);
    await waitFor(() => expect(within(post).getByRole("button", { name: "Curtir" })).toHaveAttribute("aria-pressed", "false"));
    expect(within(post).getByRole("button", { name: "Curtir" })).toHaveTextContent("0");
  });

  it("keeps the like the API confirms", async () => {
    server.use(http.put(`${API}/posts/:id/like`, () => HttpResponse.json({ postId: postId(2), likedByMe: true, likeCount: 5 })));
    renderRoute("/feed", ada);

    const post = await article("Grace Hopper");
    await userEvent.click(within(post).getByRole("button", { name: "Curtir" }));

    const unlike = await within(post).findByRole("button", { name: "Descurtir" });
    await waitFor(() => expect(unlike).toHaveTextContent("5"));
  });

  it("offers newer posts without moving the reader", async () => {
    server.use(http.get(`${API}/feed`, ({ request }) =>
      HttpResponse.json(new URL(request.url).searchParams.get("limit") === "1"
        ? pageOf([postBy(grace, 7)])
        : pageOf([postBy(grace, 2)]))));
    renderRoute("/feed", ada);

    expect(await screen.findByRole("button", { name: /Novos posts/ })).toBeInTheDocument();
    expect(postId(7) > postId(2)).toBe(true);
  });

  it("counts new posts from people you follow as they are published, and shows them on demand", async () => {
    let published = false;
    server.use(http.get(`${API}/feed`, () =>
      HttpResponse.json(pageOf(published ? [postBy(grace, 8), postBy(grace, 2)] : [postBy(grace, 2)]))));
    renderRoute("/feed", ada);
    expect(await screen.findByText("Post 2 by Grace Hopper")).toBeInTheDocument();

    published = true;
    act(() => {
      liveEvents.emit("post", { postId: postId(8), authorId: grace.id });
      liveEvents.emit("post", { postId: postId(1), authorId: grace.id }); // older than what is shown
    });
    await userEvent.click(await screen.findByRole("button", { name: "Mostrar 1 novo post" }));

    expect(await screen.findByText("Post 8 by Grace Hopper")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /novo post/ })).not.toBeInTheDocument();
  });
});
