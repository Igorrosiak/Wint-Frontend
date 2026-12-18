import { describe, expect, it } from "vitest";
import { ApiError, errorMessage, unwrap } from "./problem";

const response = (status: number) => new Response(null, { status });

describe("unwrap", () => {
  it("returns data of successful responses", () => {
    expect(unwrap({ data: { ok: true }, response: response(200) })).toEqual({ ok: true });
  });

  it("throws an ApiError carrying the problem details", () => {
    const error = { detail: "Invalid fields", errors: { email: "taken" } };
    try {
      unwrap({ error, response: response(400) });
      expect.unreachable();
    } catch (thrown) {
      expect(thrown).toBeInstanceOf(ApiError);
      expect(thrown).toMatchObject({ status: 400, message: "Invalid fields", fieldErrors: { email: "taken" } });
    }
  });

  it("falls back to a generic message when there is no body", () => {
    expect(() => unwrap({ response: response(503) })).toThrow("Request failed with status 503");
  });
});

describe("errorMessage", () => {
  it("uses the API message or a friendly default", () => {
    expect(errorMessage(new ApiError({ status: 409, detail: "Email is already registered" }))).toBe(
      "Email is already registered",
    );
    expect(errorMessage(new TypeError("Failed to fetch"))).toMatch(/Algo deu errado/);
  });
});
