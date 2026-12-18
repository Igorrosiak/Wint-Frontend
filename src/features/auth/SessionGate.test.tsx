import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { ada, tokenFor } from "../../test/fixtures";
import { API, server } from "../../test/server";
import { SessionGate } from "./SessionGate";
import { useSession } from "./useSession";

function WhoAmI() {
  const session = useSession();
  return <p>{session.status === "authenticated" ? session.user.username : session.status}</p>;
}

describe("SessionGate", () => {
  it("restores the session from the refresh cookie before rendering", async () => {
    server.use(http.post(`${API}/auth/refresh`, () => HttpResponse.json(tokenFor(ada))));

    render(<SessionGate><WhoAmI /></SessionGate>);

    expect(screen.getByRole("img", { name: "Wint" })).toBeInTheDocument();
    expect(await screen.findByText("ada")).toBeInTheDocument();
  });
});
