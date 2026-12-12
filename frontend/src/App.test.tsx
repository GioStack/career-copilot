import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "./App";
import { health } from "./client";

vi.mock("./client");

const CHECKING = "Connecting to the server...";
const OK = "Server: connected";
const UNREACHABLE = "Server: unreachable. Is just dev running?";

function renderApp() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <App />
    </QueryClientProvider>,
  );
}

describe("App", () => {
  it("shows that it is checking the API while the request is pending", () => {
    vi.mocked(health).mockReturnValue(new Promise<never>(() => {}));

    renderApp();

    expect(screen.getByText(CHECKING)).toBeInTheDocument();
    expect(screen.queryByText(OK)).not.toBeInTheDocument();
    expect(screen.queryByText(UNREACHABLE)).not.toBeInTheDocument();
  });

  it("shows that the API is ok when the health check succeeds", async () => {
    vi.mocked(health).mockResolvedValue({ data: { status: "ok" }, error: undefined });

    renderApp();

    expect(await screen.findByText(OK)).toBeInTheDocument();
    expect(screen.queryByText(CHECKING)).not.toBeInTheDocument();
    expect(screen.queryByText(UNREACHABLE)).not.toBeInTheDocument();
  });

  it("shows that the API is unreachable when the health check fails", async () => {
    vi.mocked(health).mockRejectedValue(new Error("Network error"));

    renderApp();

    expect(await screen.findByText(UNREACHABLE)).toBeInTheDocument();
    expect(screen.queryByText(CHECKING)).not.toBeInTheDocument();
    expect(screen.queryByText(OK)).not.toBeInTheDocument();
  });

  it("shows the sidebar", () => {
    vi.mocked(health).mockReturnValue(new Promise<never>(() => {}));

    renderApp();

    expect(screen.getByRole("navigation", { name: "Vault" })).toBeInTheDocument();
  });
});
