import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { liveEvents } from "../../shared/api/live";
import { ada, grace, notificationFrom, pageOf, postId } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, eventStream, server } from "../../test/server";

const bell = () => screen.getByRole("link", { name: /Notificações/ });

describe("notifications", () => {
  it("receives notifications live: badge, tab title and an announcement", async () => {
    server.use(http.get(`${API}/notifications/unread-count`, () => HttpResponse.json({ count: 3 })));
    server.use(http.get(`${API}/stream`, () => eventStream(
      { event: "ready", data: {} },
      { event: "notification", data: { notification: notificationFrom(grace, "POST_LIKED", 1), unreadCount: 3 } },
    )));
    renderRoute("/feed", ada);

    await waitFor(() => expect(bell()).toHaveAccessibleName("Notificações, 3 não lidas"));
    expect(document.title).toBe("(3) Wint");
    expect(await screen.findByText("Grace Hopper curtiu seu post")).toBeInTheDocument();
  });

  it("clears the badge when another tab reads them", async () => {
    server.use(http.get(`${API}/notifications/unread-count`, () => HttpResponse.json({ count: 2 })));
    renderRoute("/feed", ada);
    await waitFor(() => expect(bell()).toHaveAccessibleName("Notificações, 2 não lidas"));

    act(() => liveEvents.emit("read", { count: 0 }));

    await waitFor(() => expect(bell()).toHaveAccessibleName("Notificações"));
  });

  it("lists notifications, highlights the new ones and marks them read", async () => {
    let markedRead = false;
    server.use(
      http.get(`${API}/notifications/unread-count`, () => HttpResponse.json({ count: markedRead ? 0 : 2 })),
      http.get(`${API}/notifications`, () => HttpResponse.json(pageOf([
        { ...notificationFrom(grace, "MENTIONED", 4), commentId: "c1" },
        notificationFrom(grace, "USER_FOLLOWED", 3),
        notificationFrom(grace, "POST_COMMENTED", 2),
        notificationFrom(grace, "POST_LIKED", 1, true),
      ]))),
      http.put(`${API}/notifications/read`, () => {
        markedRead = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderRoute("/notifications", ada);

    const items = await screen.findAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent("Grace Hopper mencionou você em um comentário (nova)“Excerpt 4”");
    expect(within(items[0] as HTMLElement).getByRole("link")).toHaveAttribute("href", `/posts/${postId(1)}`);
    expect(items[1]).toHaveTextContent("Grace Hopper começou a seguir você (nova)");
    expect(within(items[1] as HTMLElement).getByRole("link")).toHaveAttribute("href", "/profile/grace");
    expect(items[2]).toHaveTextContent("comentou no seu post (nova)“Excerpt 2”");
    expect(items[3]).not.toHaveTextContent("(nova)");
    await waitFor(() => expect(markedRead).toBe(true));
    await waitFor(() => expect(bell()).toHaveAccessibleName("Notificações"));
  });

  it("puts live notifications on top of the open inbox without announcing them", async () => {
    renderRoute("/notifications", ada);
    expect(await screen.findByText(/Nada por aqui ainda/)).toBeInTheDocument();

    act(() => liveEvents.emit("notification", { notification: notificationFrom(grace, "USER_FOLLOWED", 9), unreadCount: 1 }));

    expect(await screen.findByRole("listitem")).toHaveTextContent("Grace Hopper começou a seguir você");
    expect(screen.getAllByText(/começou a seguir você/)).toHaveLength(1); // listed, not announced
    await userEvent.click(screen.getByRole("link", { name: /Grace Hopper/ }));
  });
});
