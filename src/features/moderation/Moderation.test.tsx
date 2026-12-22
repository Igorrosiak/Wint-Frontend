import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import type { Report } from "../../shared/api/types";
import { ada, grace, pageOf, postBy, profileOf } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, server } from "../../test/server";

const moderator = { ...ada, role: "ADMIN" };

const reportOf = (overrides: Partial<Report> = {}): Report => ({
  id: "r1", targetType: "POST", targetId: postBy(grace, 2).id,
  targetOwner: { id: grace.id, name: grace.name, username: grace.username, avatarUrl: null },
  snapshot: "Buy followers at a discount", reason: "SPAM", details: "Seen it twice",
  reporter: { id: ada.id, name: ada.name, username: ada.username, avatarUrl: null },
  createdAt: "2026-12-18T10:00:00Z", openReportsOnTarget: 2, hidden: false, ...overrides,
});

describe("reporting", () => {
  it("reports someone else's post with a reason, never one's own", async () => {
    const bodies: unknown[] = [];
    server.use(http.post(`${API}/posts/:id/report`, async ({ request, params }) => {
      bodies.push({ id: params.id, ...(await request.json() as object) });
      return new HttpResponse(null, { status: 202 });
    }));
    renderRoute("/feed?tab=explore", ada);

    // Every post has a menu; only someone else's offers to report it.
    const reportable: HTMLElement[] = [];
    for (const menu of await screen.findAllByRole("button", { name: "Mais opções do post" })) {
      await userEvent.click(menu);
      if (screen.queryByRole("button", { name: "Denunciar post" })) reportable.push(menu);
      await userEvent.keyboard("{Escape}");
    }
    expect(reportable).toHaveLength(1);
    await userEvent.click(reportable[0] as HTMLElement);
    await userEvent.click(screen.getByRole("button", { name: "Denunciar post" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("button", { name: "Denunciar" })).toBeDisabled();
    await userEvent.click(within(dialog).getByLabelText("Spam ou golpe"));
    await userEvent.click(within(dialog).getByRole("button", { name: "Denunciar" }));

    expect(await screen.findByText(/Denúncia enviada/)).toBeInTheDocument();
    expect(bodies).toEqual([{ id: postBy(grace, 2).id, reason: "SPAM", details: null }]);
  });
});

describe("blocking", () => {
  it("blocks from the profile after confirming, and explains the hidden posts", async () => {
    let blocked = false;
    server.use(
      http.get(`${API}/users/grace`, () => HttpResponse.json(profileOf(grace))),
      http.get(`${API}/users/me/blocks/:userId`, () => HttpResponse.json({ blocked })),
      http.put(`${API}/users/me/blocks/:userId`, () => {
        blocked = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderRoute("/profile/grace", ada);

    await userEvent.click(await screen.findByRole("button", { name: "Mais opções do perfil" }));
    await userEvent.click(await screen.findByRole("button", { name: "Bloquear" }));

    expect(await screen.findByRole("button", { name: "Desbloquear" })).toBeInTheDocument();
    expect(await screen.findByText(/Você bloqueou @grace/)).toBeInTheDocument();
    expect(window.confirm).toHaveBeenCalledWith(expect.stringContaining("não será avisado"));
  });

  it("lists blocked people so they can be unblocked", async () => {
    const unblocked: string[] = [];
    server.use(
      http.get(`${API}/users/me/blocks`, () => HttpResponse.json(pageOf([profileOf(grace)]))),
      http.get(`${API}/users/me/blocks/:userId`, () => HttpResponse.json({ blocked: true })),
      http.delete(`${API}/users/me/blocks/:userId`, ({ params }) => {
        unblocked.push(params.userId as string);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderRoute("/settings/blocked", ada);

    expect(await screen.findByRole("link", { name: "Grace Hopper" })).toBeInTheDocument();
    await userEvent.click(await screen.findByRole("button", { name: "Desbloquear" }));

    await waitFor(() => expect(unblocked).toEqual([grace.id]));
  });
});

describe("moderation queue", () => {
  it("is linked for moderators, shows the reported text and removes it on request", async () => {
    const verdicts: unknown[] = [];
    let queue = [reportOf(), reportOf({ id: "r2", targetType: "USER", snapshot: "Grace Hopper (@grace)" })];
    server.use(
      http.get(`${API}/admin/reports`, () => HttpResponse.json(pageOf(queue))),
      http.put(`${API}/admin/reports/:id`, async ({ request, params }) => {
        verdicts.push({ id: params.id, ...(await request.json() as object) });
        queue = queue.filter((report) => report.id !== params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderRoute("/feed", moderator);

    await userEvent.click(await screen.findByRole("link", { name: "Moderação" }));
    const post = await screen.findByRole("article", { name: "Denúncia de post" });
    expect(post).toHaveTextContent("Buy followers at a discount");
    expect(post).toHaveTextContent("2 denúncias");
    expect(within(screen.getByRole("article", { name: "Denúncia de perfil" }))
      .queryByRole("button", { name: /Remover/ })).not.toBeInTheDocument();

    await userEvent.click(within(post).getByRole("button", { name: "Remover post" }));

    await waitFor(() => expect(screen.queryByRole("article", { name: "Denúncia de post" })).not.toBeInTheDocument());
    expect(verdicts).toEqual([{ id: "r1", verdict: "REMOVE", suspensionDays: null }]);
  });

  it("suspends the owner of hidden content for the chosen time", async () => {
    const verdicts: unknown[] = [];
    server.use(
      http.get(`${API}/admin/reports`, () => HttpResponse.json(pageOf(verdicts.length ? [] : [reportOf({ hidden: true })]))),
      http.put(`${API}/admin/reports/:id`, async ({ request }) => {
        verdicts.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderRoute("/admin/reports", moderator);

    const report = await screen.findByRole("article", { name: "Denúncia de post" });
    expect(report).toHaveTextContent("Oculto automaticamente");
    await userEvent.click(within(report).getByRole("button", { name: "Suspender conta" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByLabelText("30 dias"));
    await userEvent.click(within(dialog).getByRole("button", { name: "Suspender" }));

    expect(await screen.findByText("Conta suspensa")).toBeInTheDocument();
    expect(verdicts).toEqual([{ verdict: "SUSPEND", suspensionDays: 30 }]);
    expect(await screen.findByText(/Nenhuma denúncia aberta/)).toBeInTheDocument();
  });

  it("lists suspended accounts and reinstates them", async () => {
    let suspended = true;
    const user = { id: grace.id, name: grace.name, username: grace.username, avatarUrl: null };
    server.use(
      http.get(`${API}/admin/suspensions`, () => HttpResponse.json(pageOf(
        suspended ? [{ user, since: "2026-12-18T10:00:00Z", until: null }] : []))),
      http.delete(`${API}/admin/suspensions/:id`, () => {
        suspended = false;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderRoute("/admin/suspensions", moderator);

    expect(await screen.findByText(/sem prazo para terminar/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reativar @grace" }));

    expect(await screen.findByText("Nenhuma conta suspensa.")).toBeInTheDocument();
  });

  it("is closed to everyone else", async () => {
    renderRoute("/admin/reports", ada);

    expect(await screen.findByText("Esta área é só para moderadores.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Moderação" })).not.toBeInTheDocument();
  });
});
