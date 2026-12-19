import { describe, expect, it } from "vitest";
import { safeImageSrc } from "./safeUrl";

describe("safeImageSrc", () => {
  it.each([
    ["/api/v1/media/avatars/a.png", "/api/v1/media/avatars/a.png"],
    ["https://cdn.wint.dev/a.png", "https://cdn.wint.dev/a.png"],
    ["javascript:alert(1)", null],
    ["data:text/html,<script>", null],
    ["//evil.example/a.png", null],
    ["http://insecure.example/a.png", null],
    [null, null],
  ])("%s → %s", (url, expected) => expect(safeImageSrc(url)).toBe(expected));
});
