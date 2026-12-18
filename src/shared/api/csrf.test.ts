import { afterEach, describe, expect, it } from "vitest";
import { csrfHeaders } from "./csrf";

const expire = (name: string) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
};

describe("csrfHeaders", () => {
  afterEach(() => {
    expire("XSRF-TOKEN");
    expire("other");
  });

  it("echoes the XSRF-TOKEN cookie in the X-XSRF-TOKEN header", () => {
    document.cookie = "other=1";
    document.cookie = "XSRF-TOKEN=abc%2D123";

    expect(csrfHeaders()).toEqual({ "X-XSRF-TOKEN": "abc-123" });
  });

  it("sends no header when there is no token yet", () => {
    expect(csrfHeaders()).toEqual({});
  });
});
