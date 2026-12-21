import { useEffect, useEffectEvent } from "react";
import { sessionStore } from "./session";
import type { SocketEventMap } from "./types";

type SocketEventName = keyof SocketEventMap;
type Handler<E extends SocketEventName> = (frame: SocketEventMap[E]) => void;

export const SOCKET_PATH = "/api/v1/ws";
/** The server closes with this code when the token is missing, invalid or expired. */
const UNAUTHENTICATED = 4401;
const MIN_RETRY_MS = 1_000;
const MAX_RETRY_MS = 30_000;

const handlers = new Map<SocketEventName, Set<(frame: unknown) => void>>();
let socket: WebSocket | null = null;
let wanted = false;
let attempt = 0;
let retryTimer: ReturnType<typeof setTimeout> | undefined;

function emit(type: string, frame: unknown) {
  handlers.get(type as SocketEventName)?.forEach((handler) => handler(frame));
}

/** Exponential backoff with jitter, as for the live event stream. */
const retryDelay = (n: number) => Math.min(MAX_RETRY_MS, MIN_RETRY_MS * 2 ** n) * (0.5 + Math.random() / 2);

function socketUrl() {
  const url = new URL(SOCKET_PATH, window.location.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url;
}

function scheduleReconnect(refreshFirst: boolean) {
  if (!wanted) return;
  const delay = retryDelay(attempt);
  attempt += 1;
  retryTimer = setTimeout(() => {
    if (!wanted) return;
    if (refreshFirst) {
      void sessionStore.refresh().then((ok) => {
        if (ok) open();
        // Not refreshed but still signed in: the API could not answer, so keep trying.
        else if (sessionStore.getAccessToken()) scheduleReconnect(true);
      });
    } else {
      open();
    }
  }, delay);
}

function open() {
  const token = sessionStore.getAccessToken();
  if (!wanted || !token) return;
  const current = new WebSocket(socketUrl());
  socket = current;
  // Browsers cannot send headers on a WebSocket and a token in the URL ends up in logs: the
  // first frame authenticates instead (ADR-0015 in the API).
  current.addEventListener("open", () => current.send(JSON.stringify({ type: "auth", token })));
  current.addEventListener("message", (event: MessageEvent<string>) => {
    const frame = JSON.parse(event.data) as { type: string };
    if (frame.type === "ready") attempt = 0;
    emit(frame.type, frame);
  });
  current.addEventListener("close", (event) => {
    if (socket !== current) return;
    socket = null;
    scheduleReconnect(event.code === UNAUTHENTICATED);
  });
}

/**
 * The message socket: pushes new messages, typing and read receipts. One per tab, shared by
 * every subscriber; "ready" is emitted on each (re)connection so views can catch up.
 */
export const messageSocket = {
  connect() {
    if (wanted) return;
    wanted = true;
    attempt = 0;
    open();
  },
  disconnect() {
    wanted = false;
    clearTimeout(retryTimer);
    const current = socket;
    socket = null;
    current?.close(1000);
  },
  /** Sends a frame if the socket is open; typing indicators are best effort. */
  send(frame: { type: "typing"; conversationId: string }) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(frame));
  },
  subscribe<E extends SocketEventName>(type: E, handler: Handler<E>) {
    const set = handlers.get(type) ?? new Set();
    handlers.set(type, set);
    const listener = handler as (frame: unknown) => void;
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  },
  /** For tests: deliver a frame as if it came from the server. */
  emit,
};

/** Runs `handler` for each socket frame of `type` while the component is mounted. */
export function useSocketEvent<E extends SocketEventName>(type: E, handler: Handler<E>) {
  const onFrame = useEffectEvent(handler);
  useEffect(() => messageSocket.subscribe(type, (frame) => onFrame(frame)), [type]);
}
