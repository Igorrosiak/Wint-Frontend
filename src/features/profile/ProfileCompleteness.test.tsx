import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ada } from "../../test/fixtures";
import { renderRoute } from "../../test/render";

// Ada has 1 work, 1 skill, 1 article, a presentation and a GitHub link; no photo, no projects.
describe("profile completeness", () => {
  it("shows the owner what is missing, each item linked to its section", async () => {
    renderRoute("/profile/ada", ada);

    const meter = await screen.findByRole("region", { name: "Complete seu perfil" });
    expect(within(meter).getByText("Seu perfil está 55% completo")).toBeInTheDocument();
    expect(within(meter).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "55");
    const missing = within(meter).getAllByRole("link");
    expect(missing.map((link) => link.getAttribute("href"))).toEqual(["#skills", "#portfolio", "#profile"]);
    expect(within(meter).queryByText(/Experiência/)).not.toBeInTheDocument();
  });

  it("is never shown to visitors", async () => {
    renderRoute("/profile/ada");

    expect(await screen.findByRole("heading", { level: 1, name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Complete seu perfil" })).not.toBeInTheDocument();
  });

  it("suggests the next step beside the feed", async () => {
    renderRoute("/feed", ada);

    const card = await screen.findByRole("region", { name: "Complete seu perfil" });
    expect(within(card).getByRole("link", { name: "3 habilidades" })).toHaveAttribute("href", "/profile/ada#skills");
  });
});
