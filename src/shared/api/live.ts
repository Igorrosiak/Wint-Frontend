import { useEffect, useEffectEvent } from "react";
import { authFetch } from "./client";
import { createSseParser } from "./sse";
import type { LiveEventMap } from "./types";

type LiveEventName = keyof LiveEventMap;
type Handler<E extends LiveEventName> = (payload: LiveEventMap[E]) => void;

const STREAM_URL = "/api/v1/stream";
const MIN_RETRY_MS = 1_000;
const MAX_RETRY_MS = 30_000;
const HEALTHY_STREAM_MS = 5_000;

const handlers = new Map<LiveEventName, Set<(payload: unknown) => void>>();
let controller: AbortController | null = null;

function emit(event: string, payload: unknown) {
  handlers.get(event as LiveEventName)?.forEach((handler) => handler(payload));
}

async function readStream(signal: AbortSignal): Promise<boolean> {
  const request = new Request(new URL(STREAM_URL, window.location.origin), {
    headers: { Accept: "text/event-stream" },
    signal,
  });
  const response = await authFetch(request);
  if (!response.ok || !response.body) {
    return false;
  }
  const parse = createSseParser();
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return true;
    for (const { event, data } of parse(value)) {
      emit(event, JSON.parse(data));
    }
  }
}

/** Exponential backoff with jitter, so a restarted API is not hit by every client at once. */
const retryDelay = (attempt: number) =>
  Math.min(MAX_RETRY_MS, MIN_RETRY_MS * 2 ** attempt) * (0.5 + Math.random() / 2);

async function run(signal: AbortSignal) {
  let attempt = 0;
  while (!signal.aborted) {
    const openedAt = Date.now();
    try {
      // A stream that lived (the server ends it every 15 min) reconnects right away; one that ended
      // at once, say cut by a proxy, backs off like a failure instead of looping.
      const lived = (await readStream(signal)) && Date.now() - openedAt > HEALTHY_STREAM_MS;
      attempt = lived ? 0 : attempt + 1;
    } catch {
      attempt += 1;
    }
    if (attempt > 0 && !signal.aborted) {
      await new Promise((resolve) => setTimeout(resolve, retryDelay(attempt - 1)));
    }
  }
}

/**
 * One live event stream for the whole app, shared by every subscriber. "ready" is emitted on each
 * (re)connection: subscribers use it to catch up on what they may have missed while offline.
 */
export const liveEvents = {
  connect() {
    if (controller) return;
    controller = new AbortController();
    void run(controller.signal);
  },
  disconnect() {
    controller?.abort();
    controller = null;
  },
  subscribe<E extends LiveEventName>(event: E, handler: Handler<E>) {
    const set = handlers.get(event) ?? new Set();
    handlers.set(event, set);
    const listener = handler as (payload: unknown) => void;
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  },
  /** For tests: deliver an event as if it came from the server. */
  emit,
};

/** Runs `handler` for each live `event` while the component is mounted. */
export function useLiveEvent<E extends LiveEventName>(event: E, handler: Handler<E>) {
  const onEvent = useEffectEvent(handler);
  useEffect(() => liveEvents.subscribe(event, (payload) => onEvent(payload)), [event]);
}
