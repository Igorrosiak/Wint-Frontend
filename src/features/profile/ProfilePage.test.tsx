import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { toastStore } from "../../shared/ui/toast";
import { ada, grace } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, problem, server } from "../../test/server";

const section = (name: string) => screen.getByRole("region", { name });

describe("ProfilePage", () => {
  it("shows every section of a public profile to visitors", async () => {
    renderRoute("/profile/ada");

    expect(await screen.findByRole("heading", { level: 1, name: "Ada Lovelace" })).toBeInTheDocument();
    expect(await within(section("Habilidades")).findByText("Java")).toBeInTheDocument();
    expect(await within(section("Experiências")).findByRole("heading", { name: "Backend Developer" })).toBeInTheDocument();
    expect(await within(section("Artigos")).findByText("Notes on the Analytical Engine")).toBeInTheDocument();
    expect(await within(section("Recomendações")).findByText("Grace Hopper")).toBeInTheDocument();
    expect(within(section("Projetos")).getByText("Nada por aqui ainda.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Adicionar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Recomendar" })).not.toBeInTheDocument();
  });

  it("tells when the profile does not exist", async () => {
    renderRoute("/profile/ghost");

    expect(await screen.findByText("Perfil não encontrado")).toBeInTheDocument();
  });

  it("lets the owner add a skill", async () => {
    let created: unknown;
    server.use(http.post(`${API}/skills`, async ({ request }) => {
      created = await request.json();
      return HttpResponse.json({ id: "s2", ownerId: ada.id, ...(created as object) }, { status: 201 });
    }));
    renderRoute("/profile/ada", ada);

    await userEvent.click(await within(await screen.findByRole("region", { name: "Habilidades" })).findByRole("button", { name: "Adicionar" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("Nome"), "React");
    await userEvent.type(within(dialog).getByLabelText("Descrição"), "SPAs");
    await userEvent.type(within(dialog).getByLabelText(/Ícone/), "react");
    await userEvent.click(within(dialog).getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(created).toEqual({ name: "React", description: "SPAs", icon: "react" }));
  });

  it("lets the owner delete a skill after confirming", async () => {
    let deleted = false;
    server.use(http.delete(`${API}/skills/:id`, () => {
      deleted = true;
      return new HttpResponse(null, { status: 204 });
    }));
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderRoute("/profile/ada", ada);

    const skills = await screen.findByRole("region", { name: "Habilidades" });
    await userEvent.click(await within(skills).findByRole("button", { name: "Excluir" }));

    await waitFor(() => expect(deleted).toBe(true));
  });

  it("says so when an item could not be deleted", async () => {
    server.use(http.delete(`${API}/skills/:id`, () => problem(503, "Unavailable")));
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderRoute("/profile/ada", ada);

    const skills = await screen.findByRole("region", { name: "Habilidades" });
    await userEvent.click(await within(skills).findByRole("button", { name: "Excluir" }));

    await waitFor(() => expect(toastStore.getSnapshot()).toContainEqual(expect.objectContaining({ tone: "error" })));
    expect(within(skills).getByText("Java")).toBeInTheDocument();
  });

  it("validates work dates before submitting", async () => {
    renderRoute("/profile/ada", ada);

    await userEvent.click(await within(await screen.findByRole("region", { name: "Experiências" })).findByRole("button", { name: "Adicionar" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("Cargo"), "Dev");
    await userEvent.type(within(dialog).getByLabelText("Local"), "Remote");
    await userEvent.type(within(dialog).getByLabelText("Início"), "2024-05-01");
    await userEvent.type(within(dialog).getByLabelText(/Fim/), "2024-01-01");
    await userEvent.click(within(dialog).getByRole("button", { name: "Salvar" }));

    expect(await within(dialog).findByText("O fim deve ser após o início")).toBeInTheDocument();
  });

  it("offers other signed-in users to recommend the profile", async () => {
    server.use(http.get(`${API}/users/:id/recommendations`, () => HttpResponse.json([])));
    renderRoute("/profile/ada", grace);

    expect(await screen.findByRole("button", { name: "Recomendar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Adicionar" })).not.toBeInTheDocument();
  });
});
