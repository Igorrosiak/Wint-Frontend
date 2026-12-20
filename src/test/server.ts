import { http, HttpResponse, ws } from "msw";
import { setupServer } from "msw/node";
import { ada, blogPost, grace, pageOf, postBy, profileOf, recommendation, skill, tokenFor, work } from "./fixtures";

export const API = "/api/v1";

/** A live event stream that stays open after its events, like the real one. */
export const eventStream = (...events: { event: string; data: unknown }[]) => {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const { event, data } of events) {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      }
    },
  });
  return new HttpResponse(body, { headers: { "Content-Type": "text/event-stream" } });
};

export const problem = (status: number, detail: string, errors?: Record<string, string>) =>
  HttpResponse.json({ status, detail, ...(errors && { errors }) }, { status });

/** The message socket: answers the auth frame with "ready", like the real one. */
export const messageSocketLink = ws.link(/\/api\/v1\/ws$/);

const messageSocketHandler = messageSocketLink.addEventListener("connection", ({ client }) => {
  client.addEventListener("message", (event) => {
    if (typeof event.data === "string" && event.data.includes("\"auth\"")) client.send(JSON.stringify({ type: "ready" }));
  });
});

/** Default happy-path API. Tests override single endpoints with server.use(...). */
export const handlers = [
  http.post(`${API}/auth/refresh`, () => problem(401, "Missing refresh token")),
  http.post(`${API}/auth/login`, () => HttpResponse.json(tokenFor(ada))),
  http.post(`${API}/auth/logout`, () => new HttpResponse(null, { status: 204 })),
  http.post(`${API}/auth/password-reset`, () => new HttpResponse(null, { status: 202 })),
  http.post(`${API}/auth/password-reset/confirm`, () => new HttpResponse(null, { status: 204 })),
  http.post(`${API}/auth/email-verification/confirm`, () => new HttpResponse(null, { status: 204 })),
  http.post(`${API}/users/me/email-verification`, () => new HttpResponse(null, { status: 202 })),
  http.post(`${API}/users`, () => HttpResponse.json(ada, { status: 201 })),
  http.get(`${API}/users/ada`, () => HttpResponse.json(profileOf(ada))),
  http.get(`${API}/users`, () => HttpResponse.json({ content: [profileOf(grace)], page: { size: 6, number: 0, totalElements: 1, totalPages: 1 } })),
  http.get(`${API}/users/me/suggestions`, () => HttpResponse.json([])),
  http.get(`${API}/users/me/blocks/:userId`, () => HttpResponse.json({ blocked: false })),
  http.get(`${API}/users/me/blocks`, () => HttpResponse.json(pageOf([]))),
  http.get(`${API}/users/:username`, () => problem(404, "User was not found")),
  http.get(`${API}/users/:id/skills`, () => HttpResponse.json([skill])),
  http.get(`${API}/users/:id/curriculums`, () => HttpResponse.json([])),
  http.get(`${API}/users/:id/works`, () => HttpResponse.json([work])),
  http.get(`${API}/users/:id/blogs`, () => HttpResponse.json([blogPost])),
  http.get(`${API}/users/:id/recommendations`, () => HttpResponse.json([recommendation])),
  http.get(`${API}/users/:id/posts`, () => HttpResponse.json(pageOf([postBy(ada, 1)]))),
  http.get(`${API}/users/:id/github`, () =>
    HttpResponse.json({ status: 404, detail: "This profile links no GitHub account", code: "github.not-linked" }, { status: 404 })),
  http.get(`${API}/users/:id/follow-stats`, () => HttpResponse.json({ followers: 3, following: 2, followedByMe: false })),
  http.get(`${API}/feed`, () => HttpResponse.json(pageOf([postBy(grace, 2)]))),
  http.get(`${API}/posts`, () => HttpResponse.json(pageOf([postBy(grace, 2), postBy(ada, 1)]))),
  http.get(`${API}/hashtags/trending`, () => HttpResponse.json([])),
  http.get(`${API}/hashtags/:tag/posts`, () => HttpResponse.json(pageOf([]))),
  http.get(`${API}/stream`, () => eventStream({ event: "ready", data: {} })),
  http.get(`${API}/notifications/unread-count`, () => HttpResponse.json({ count: 0 })),
  http.get(`${API}/notifications`, () => HttpResponse.json(pageOf([]))),
  http.put(`${API}/notifications/read`, () => new HttpResponse(null, { status: 204 })),
  http.get(`${API}/blogs/:id`, () => HttpResponse.json(blogPost)),
  http.get(`${API}/conversations/unread-count`, () => HttpResponse.json({ count: 0 })),
  http.get(`${API}/conversations`, () => HttpResponse.json(pageOf([]))),
  http.get(`${API}/conversations/with/:userId`, () => problem(404, "Conversation not found")),
  messageSocketHandler,
];

export const server = setupServer(...handlers);
