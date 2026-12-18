import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderRoute } from "../../test/render";

describe("BlogPostPage", () => {
  it("renders the full article", async () => {
    renderRoute("/blog/b1");

    expect(await screen.findByRole("heading", { name: "Notes on the Analytical Engine" })).toBeInTheDocument();
    expect(screen.getByText("Full article body")).toBeInTheDocument();
  });
});
