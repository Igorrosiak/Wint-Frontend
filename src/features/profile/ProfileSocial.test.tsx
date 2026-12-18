import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { api } from "../../shared/api/client";
import { sessionStore } from "../../shared/api/session";
import { ada, grace, pageOf, profileOf } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, problem, server } from "../../test/server";

const fileInput = () => {
  const input = document.body.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error("photo input not rendered");
  return input;
};

describe("profile social features", () => {
  it("shows the person's posts and follow counts", async () => {
    renderRoute("/profile/ada");

    expect(await within(await screen.findByRole("region", { name: "Posts" })).findByText("Post 1 by Ada Lovelace")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /3 seguidores/ })).toBeInTheDocument();
  });

  it("follows optimistically and lists followers", async () => {
    let followed = false;
    server.use(
      http.get(`${API}/users/grace`, () => HttpResponse.json(profileOf(grace))),
      http.put(`${API}/users/me/following/:id`, () => {
        followed = true;
        return new HttpResponse(null, { status: 204 });
      }),
      http.get(`${API}/users/:id/followers`, () => HttpResponse.json(pageOf([{ id: ada.id, name: ada.name, username: "ada", avatarUrl: null }]))),
    );
    renderRoute("/profile/grace", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Seguir Grace Hopper" }));

    expect(await screen.findByRole("button", { name: /4 seguidores/ })).toBeInTheDocument();
    await waitFor(() => expect(followed).toBe(true));
    await userEvent.click(screen.getByRole("button", { name: /seguidores/ }));
    expect(await within(await screen.findByRole("dialog")).findByText("Ada Lovelace")).toBeInTheDocument();
  });

  it("undoes the follow when the API fails", async () => {
    server.use(
      http.get(`${API}/users/grace`, () => HttpResponse.json(profileOf(grace))),
      http.put(`${API}/users/me/following/:id`, () => problem(500, "boom")),
    );
    renderRoute("/profile/grace", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Seguir Grace Hopper" }));

    expect(await screen.findByRole("status")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: /3 seguidores/ })).toBeInTheDocument());
  });

  it("uploads a new photo and shows it everywhere", async () => {
    // jsdom's File cannot travel through fetch under Vitest, so the client call is intercepted here.
    const put = vi.spyOn(api, "PUT").mockResolvedValue({
      data: { ...ada, avatarUrl: "/api/v1/media/avatars/new.jpg" },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);
    URL.createObjectURL = () => "blob:preview";
    URL.revokeObjectURL = () => undefined;
    renderRoute("/profile/ada", ada);

    await screen.findByRole("button", { name: "Trocar foto de perfil" });
    const photo = new File(["jpeg"], "me.jpg", { type: "image/jpeg" });
    await userEvent.upload(fileInput(), photo);

    expect(await screen.findByText("Foto atualizada")).toBeInTheDocument();
    const init = put.mock.calls[0]?.[1] as unknown as { bodySerializer: () => FormData };
    expect(put.mock.calls[0]?.[0]).toBe("/api/v1/users/me/avatar");
    expect(init.bodySerializer().get("file")).toBe(photo);
    const session = sessionStore.getSnapshot();
    expect(session.status === "authenticated" && session.user.avatarUrl).toBe("/api/v1/media/avatars/new.jpg");
    put.mockRestore();
  });

  it("refuses files that are not images before uploading", async () => {
    renderRoute("/profile/ada", ada);

    await screen.findByRole("button", { name: "Trocar foto de perfil" });
    const input = fileInput();
    await userEvent.upload(input, new File(["%PDF"], "cv.pdf", { type: "application/pdf" }), { applyAccept: false });

    expect(await screen.findByText("Envie uma imagem JPEG ou PNG.")).toBeInTheDocument();
  });
});
