import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { messageSocket } from "../../shared/api/socket";
import type { Conversation, Message, UserAccount } from "../../shared/api/types";
import { ada, grace, pageOf, profileOf } from "../../test/fixtures";
import { renderRoute } from "../../test/render";
import { API, messageSocketLink, problem, server } from "../../test/server";

const CONVERSATION = "0190f0c4-0000-7000-8000-0000000c0c00";
const messageId = (n: number) => `0190f0c4-0000-7000-8000-${String(n).padStart(12, "0")}`;

const message = (from: UserAccount, n: number, body: string): Message => ({
  id: messageId(n), conversationId: CONVERSATION, senderId: from.id, body, createdAt: "2026-12-19T10:00:00Z",
});

const conversation = (overrides: Partial<Conversation> = {}): Conversation => ({
  id: CONVERSATION,
  other: { id: grace.id, name: grace.name, username: grace.username, avatarUrl: null },
  lastMessage: message(grace, 2, "Tudo bem?"),
  unread: true,
  otherLastReadMessageId: null,
  ...overrides,
});

function withConversation(history: Message[], overrides: Partial<Conversation> = {}) {
  const reads: string[] = [];
  server.use(
    http.get(`${API}/conversations`, () => HttpResponse.json(pageOf([conversation(overrides)]))),
    http.get(`${API}/conversations/${CONVERSATION}`, () => HttpResponse.json(conversation(overrides))),
    http.get(`${API}/conversations/${CONVERSATION}/messages`, () => HttpResponse.json(pageOf(history))),
    http.put(`${API}/conversations/${CONVERSATION}/read`, async ({ request }) => {
      reads.push(((await request.json()) as { messageId: string }).messageId);
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return reads;
}

const thread = () => screen.findByRole("list", { name: "Mensagens" });

describe("messages", () => {
  it("shows the unread badge and lists conversations, bold while unread", async () => {
    server.use(http.get(`${API}/conversations/unread-count`, () => HttpResponse.json({ count: 1 })));
    withConversation([]);
    renderRoute("/messages", ada);

    expect(await screen.findByRole("link", { name: "Mensagens, 1 conversa não lida" })).toBeInTheDocument();
    const item = await screen.findByRole("link", { name: /Grace Hopper/ });
    expect(item).toHaveTextContent("Tudo bem? (não lida)");
    expect(item).toHaveAttribute("href", `/messages/${CONVERSATION}`);
    expect(screen.getByText("Escolha uma conversa.")).toBeInTheDocument();
  });

  it("opens a conversation oldest first and marks the newest message read", async () => {
    const reads = withConversation([message(grace, 2, "Tudo bem?"), message(ada, 1, "Oi Grace")]);
    renderRoute(`/messages/${CONVERSATION}`, ada);

    const items = within(await thread()).getAllByRole("listitem");
    expect(items.map((item) => item.querySelector("p")?.textContent)).toEqual(["Oi Grace", "Tudo bem?"]);
    await waitFor(() => expect(reads).toEqual([messageId(2)]));
  });

  it("sends with Enter, then shows when the other person has seen it", async () => {
    withConversation([message(grace, 1, "Oi Ada")], { unread: false });
    server.use(http.post(`${API}/conversations/${CONVERSATION}/messages`, async ({ request }) => {
      const { body } = (await request.json()) as { body: string };
      return HttpResponse.json(message(ada, 2, body), { status: 201 });
    }));
    renderRoute(`/messages/${CONVERSATION}`, ada);
    await thread();

    const composer = screen.getByLabelText("Mensagem");
    await userEvent.type(composer, "  Tudo ótimo!  {Enter}");

    expect(await within(await thread()).findByText("Tudo ótimo!")).toBeInTheDocument();
    expect(composer).toHaveValue("");
    expect(screen.queryByText("Visto")).not.toBeInTheDocument();

    act(() => messageSocket.emit("read", { type: "read", conversationId: CONVERSATION, userId: grace.id, messageId: messageId(2) }));
    expect(await screen.findByText("Visto")).toBeInTheDocument();
  });

  it("keeps the text and explains when sending is refused", async () => {
    withConversation([message(grace, 1, "Oi Ada")]);
    server.use(http.post(`${API}/conversations/${CONVERSATION}/messages`, () =>
      problem(403, "Confirme seu e-mail para enviar mensagens")));
    renderRoute(`/messages/${CONVERSATION}`, ada);
    await thread();

    await userEvent.type(screen.getByLabelText("Mensagem"), "Oi{Enter}");

    expect(await screen.findByRole("alert")).toHaveTextContent("Confirme seu e-mail para enviar mensagens");
    expect(screen.getByLabelText("Mensagem")).toHaveValue("Oi");
  });

  it("receives messages and typing live in the open conversation", async () => {
    withConversation([message(ada, 1, "Oi Grace")], { unread: false });
    renderRoute(`/messages/${CONVERSATION}`, ada);
    await thread();

    act(() => messageSocket.emit("typing", { type: "typing", conversationId: CONVERSATION, userId: grace.id }));
    expect(await screen.findByText("Grace Hopper está digitando...")).toBeInTheDocument();

    act(() => messageSocket.emit("message", { type: "message", message: message(grace, 2, "Chegou ao vivo") }));
    expect(await within(await thread()).findByText("Chegou ao vivo")).toBeInTheDocument();
    expect(screen.queryByText("Grace Hopper está digitando...")).not.toBeInTheDocument();
  });

  it("announces a message that arrives elsewhere in the app", async () => {
    renderRoute("/feed", ada);
    await screen.findByRole("link", { name: "Mensagens" });

    act(() => messageSocket.emit("message", { type: "message", message: message(grace, 3, "Psiu") }));

    expect(await screen.findByText("Você recebeu uma nova mensagem")).toBeInTheDocument();
  });

  it("starts a conversation from a profile", async () => {
    let sent: unknown;
    server.use(
      http.get(`${API}/users/grace`, () => HttpResponse.json(profileOf(grace))),
      http.post(`${API}/conversations`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(message(ada, 1, "Olá!"), { status: 201 });
      }),
    );
    withConversation([message(ada, 1, "Olá!")], { lastMessage: message(ada, 1, "Olá!"), unread: false });
    const { router } = renderRoute("/profile/grace", ada);

    await userEvent.click(await screen.findByRole("link", { name: "Mensagem" }));
    expect(await screen.findByText("Comece a conversa com Grace Hopper.")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Mensagem"), "Olá!{Enter}");

    await waitFor(() => expect(router.state.location.pathname).toBe(`/messages/${CONVERSATION}`));
    expect(sent).toEqual({ recipientId: grace.id, body: "Olá!" });
  });

  it("opens the existing conversation instead of a new one", async () => {
    server.use(
      http.get(`${API}/users/grace`, () => HttpResponse.json(profileOf(grace))),
      http.get(`${API}/conversations/with/:userId`, () => HttpResponse.json(conversation())),
    );
    withConversation([]);
    const { router } = renderRoute("/messages/new/grace", ada);

    await waitFor(() => expect(router.state.location.pathname).toBe(`/messages/${CONVERSATION}`));
  });

  it("authenticates the socket with its first frame and sends typing", async () => {
    const frames: string[] = [];
    server.use(messageSocketLink.addEventListener("connection", ({ client }) => {
      client.addEventListener("message", (event) => {
        frames.push(String(event.data));
        if (String(event.data).includes("auth")) client.send(JSON.stringify({ type: "ready" }));
      });
    }));
    withConversation([message(grace, 1, "Oi")], { unread: false });
    renderRoute(`/messages/${CONVERSATION}`, ada);
    await waitFor(() => expect(frames[0]).toBe(JSON.stringify({ type: "auth", token: "token-ada" })));

    await userEvent.type(screen.getByLabelText("Mensagem"), "Já vou");

    await waitFor(() => expect(frames).toContain(JSON.stringify({ type: "typing", conversationId: CONVERSATION })));
  });
});
