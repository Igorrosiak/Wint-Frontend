import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ada } from "../../test/fixtures";
import { renderRoute } from "../../test/render";

describe("résumé and public link", () => {
  it("offers anyone the PDF résumé", async () => {
    renderRoute("/profile/ada");

    const pdf = await screen.findByRole("link", { name: "Baixar currículo" });
    expect(pdf).toHaveAttribute("href", "/api/v1/users/ada/resume.pdf");
    expect(pdf).toHaveAttribute("download");
  });

  it("copies the public link, which the API renders with link-preview tags", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    renderRoute("/profile/ada", ada);
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    await user.click(await screen.findByRole("button", { name: "Copiar link público" }));

    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/u/ada`);
    expect(await screen.findByText(/Link copiado/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Baixar meu currículo" })).toBeInTheDocument();
  });
});
