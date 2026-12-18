import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { ada, blogPost, grace, pageOf, postBy, profileOf, recommendation, skill, tokenFor, work } from "./fixtures";

export const API = "/api/v1";

export const problem = (status: number, detail: string, errors?: Record<string, string>) =>
  HttpResponse.json({ status, detail, ...(errors && { errors }) }, { status });

/** Default happy-path API. Tests override single endpoints with server.use(...). */
export const handlers = [
  http.post(`${API}/auth/refresh`, () => problem(401, "Missing refresh token")),
  http.post(`${API}/auth/login`, () => HttpResponse.json(tokenFor(ada))),
  http.post(`${API}/auth/logout`, () => new HttpResponse(null, { status: 204 })),
  http.post(`${API}/users`, () => HttpResponse.json(ada, { status: 201 })),
  http.get(`${API}/users/ada`, () => HttpResponse.json(profileOf(ada))),
  http.get(`${API}/users`, () => HttpResponse.json({ content: [profileOf(grace)], page: { size: 6, number: 0, totalElements: 1, totalPages: 1 } })),
  http.get(`${API}/users/me/suggestions`, () => HttpResponse.json([])),
  http.get(`${API}/users/:username`, () => problem(404, "User was not found")),
  http.get(`${API}/users/:id/skills`, () => HttpResponse.json([skill])),
  http.get(`${API}/users/:id/curriculums`, () => HttpResponse.json([])),
  http.get(`${API}/users/:id/works`, () => HttpResponse.json([work])),
  http.get(`${API}/users/:id/blogs`, () => HttpResponse.json([blogPost])),
  http.get(`${API}/users/:id/recommendations`, () => HttpResponse.json([recommendation])),
  http.get(`${API}/users/:id/posts`, () => HttpResponse.json(pageOf([postBy(ada, 1)]))),
  http.get(`${API}/users/:id/follow-stats`, () => HttpResponse.json({ followers: 3, following: 2, followedByMe: false })),
  http.get(`${API}/feed`, () => HttpResponse.json(pageOf([postBy(grace, 2)]))),
  http.get(`${API}/posts`, () => HttpResponse.json(pageOf([postBy(grace, 2), postBy(ada, 1)]))),
  http.get(`${API}/blogs/:id`, () => HttpResponse.json(blogPost)),
];

export const server = setupServer(...handlers);
