import { describe, expect, it } from "vitest";
import { createSseParser } from "./sse";

describe("createSseParser", () => {
  it("returns events as their blocks complete, across chunk boundaries", () => {
    const parse = createSseParser();

    expect(parse("event: notif")).toEqual([]);
    expect(parse('ication\ndata: {"a":1}\n')).toEqual([]);
    expect(parse("\nevent: post\ndata: {}\n\n")).toEqual([
      { event: "notification", data: '{"a":1}' },
      { event: "post", data: "{}" },
    ]);
  });

  it("ignores heartbeat comments, joins multi-line data and accepts CRLF", () => {
    const parse = createSseParser();

    expect(parse(":\n\ndata: line 1\r\ndata: line 2\r\n\r\n")).toEqual([{ event: "message", data: "line 1\nline 2" }]);
  });
});
