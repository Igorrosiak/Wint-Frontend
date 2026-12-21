import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { ada, grace, pageOf, postBy } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, server } from "../../test/server";

describe("mentions and hashtags", () => {
  it("links mentions to profiles and hashtags to their pages", async () => {
    server.use(http.get(`${API}/posts`, () =>
      HttpResponse.json(pageOf([postBy(grace, 2, { content: "Pareando com @ada. #Java e https://wint.dev/#x" })]))));
    renderRoute("/feed");

    const post = await screen.findByRole("article");
    expect(within(post).getByRole("link", { name: "@ada" })).toHaveAttribute("href", "/profile/ada");
    expect(within(post).getByRole("link", { name: "#Java" })).toHaveAttribute("href", "/tags/java");
    expect(within(post).getByRole("link", { name: "https://wint.dev/#x" })).toHaveAttribute("target", "_blank");
  });

  it("lists a tag's posts, whatever the case it was typed in", async () => {
    const requested: string[] = [];
    server.use(
      http.get(`${API}/hashtags/:tag/posts`, ({ params }) => {
        requested.push(String(params.tag));
        return HttpResponse.json(pageOf([postBy(grace, 2, { content: "Aprendendo #java" })]));
      }),
      http.get(`${API}/hashtags/trending`, () => HttpResponse.json([{ tag: "java", people: 3, posts: 5 }])),
    );
    renderRoute("/tags/Java");

    expect(await screen.findByRole("heading", { name: "#java" })).toBeInTheDocument();
    expect(await screen.findByText(/Aprendendo/)).toBeInTheDocument();
    expect(requested).toEqual(["java"]);
    const trending = await screen.findByRole("region", { name: "Em alta na semana" });
    expect(within(trending).getByRole("link", { name: /#java/ })).toHaveTextContent("3 pessoas · 5 posts");
  });

  it("explains an unused tag", async () => {
    renderRoute("/tags/nada");

    expect(await screen.findByText("Ninguém usou #nada ainda.")).toBeInTheDocument();
  });

  it("suggests people while a mention is typed and completes the username", async () => {
    let published = "";
    server.use(http.post(`${API}/posts`, async ({ request }) => {
      published = ((await request.json()) as { content: string }).content;
      return HttpResponse.json(postBy(ada, 9, { content: published }), { status: 201 });
    }));
    renderRoute("/feed", ada);
    const box = await screen.findByRole("textbox", { name: "Escreva um post" });

    await userEvent.type(box, "Valeu @gr");
    const option = await screen.findByRole("option", { name: /Grace Hopper/ });
    expect(option).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    expect(box).toHaveValue("Valeu @grace ");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await userEvent.type(box, "pela ajuda");
    await userEvent.click(screen.getByRole("button", { name: "Publicar" }));
    await waitFor(() => expect(published).toBe("Valeu @grace pela ajuda"));
  });

  it("leaves the caret alone once the person types on, however late the next frame comes", async () => {
    const frames: FrameRequestCallback[] = [];
    const slowFrames = vi.spyOn(window, "requestAnimationFrame").mockImplementation((frame) => frames.push(frame));
    try {
      renderRoute("/feed", ada);
      const box = await screen.findByRole("textbox", { name: "Escreva um post" });
      await userEvent.type(box, "Valeu @gr");
      await screen.findByRole("option", { name: /Grace Hopper/ });
      await userEvent.keyboard("{Enter}");

      await userEvent.keyboard("hoje ");
      frames.forEach((frame) => frame(0));
      await userEvent.keyboard("#k6");

      expect(box).toHaveValue("Valeu @grace hoje #k6");
    } finally {
      slowFrames.mockRestore();
    }
  });

  it("puts the caret after a mention completed in the middle of the text", async () => {
    renderRoute("/feed", ada);
    const box = await screen.findByRole("textbox", { name: "Escreva um post" });
    await userEvent.type(box, "Valeu  demais");
    await userEvent.type(box, "@gr", { initialSelectionStart: 6, initialSelectionEnd: 6 });
    await screen.findByRole("option", { name: /Grace Hopper/ });
    await userEvent.keyboard("{Enter}");

    await userEvent.keyboard("ajudou ");

    expect(box).toHaveValue("Valeu @grace ajudou demais");
  });

  it("closes the suggestions on Escape and keeps the text", async () => {
    renderRoute("/feed", ada);
    const box = await screen.findByRole("textbox", { name: "Escreva um post" });

    await userEvent.type(box, "@gr");
    expect(await screen.findByRole("listbox", { name: "Mencionar pessoa" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(box).toHaveValue("@gr");
  });
});
