import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { expect, it, vi } from "vitest";
import { RouteErrorPage } from "./RouteErrorPage";

function Broken(): never {
  throw new Error("Failed to fetch dynamically imported module");
}

it("offers to reload when a page cannot be opened", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const router = createMemoryRouter([{ path: "/", element: <Broken />, errorElement: <RouteErrorPage /> }]);
  render(<RouterProvider router={router} />);

  expect(await screen.findByRole("alert")).toHaveTextContent("Algo deu errado");
  expect(screen.getByRole("button", { name: "Recarregar" })).toBeEnabled();
});
