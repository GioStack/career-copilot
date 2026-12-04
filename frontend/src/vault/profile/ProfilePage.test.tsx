import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getProfile, type ProfileRead } from "../../client";
import ProfilePage from "./ProfilePage";

vi.mock("../../client");

const LOADING = "Loading your profile...";
const EMPTY = "No profile yet";
const ERROR = "Could not load your profile.";

const PROFILE: ProfileRead = {
  id: "00000000-0000-0000-0000-000000000001",
  full_name: "Example Person",
  headline: "Backend Developer",
  email: "person@example.com",
  phone: null,
  location: "Thessaloniki, Greece",
  about: "Builds small, well-tested services.",
  linkedin_url: "https://linkedin.com/in/example",
  github_url: "https://github.com/example",
  portfolio_url: null,
  birth_date: "1990-01-15",
};

function renderProfilePage() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProfilePage />
    </QueryClientProvider>,
  );
}

describe("ProfilePage", () => {
  it("shows that it is loading the profile while the request is pending", () => {
    vi.mocked(getProfile).mockReturnValue(new Promise<never>(() => {}));

    renderProfilePage();

    expect(screen.getByText(LOADING)).toBeInTheDocument();
    expect(screen.queryByText(EMPTY)).not.toBeInTheDocument();
    expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
    expect(screen.queryByRole("form", { name: "Profile" })).not.toBeInTheDocument();
  });

  it("shows an empty form when there is no profile yet", async () => {
    vi.mocked(getProfile).mockResolvedValue({
      data: undefined,
      error: { detail: "Profile not found" },
      response: new Response(null, { status: 404 }),
    });

    renderProfilePage();

    expect(await screen.findByText(EMPTY)).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Profile" })).toHaveFormValues({
      full_name: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      birth_date: "",
      about: "",
      linkedin_url: "",
      github_url: "",
      portfolio_url: "",
    });
    expect(screen.queryByText(LOADING)).not.toBeInTheDocument();
    expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
  });

  it("shows the profile in the form when it exists", async () => {
    vi.mocked(getProfile).mockResolvedValue({ data: PROFILE, error: undefined });

    renderProfilePage();

    expect(await screen.findByRole("form", { name: "Profile" })).toHaveFormValues({
      full_name: "Example Person",
      headline: "Backend Developer",
      email: "person@example.com",
      phone: "",
      location: "Thessaloniki, Greece",
      birth_date: "1990-01-15",
      about: "Builds small, well-tested services.",
      linkedin_url: "https://linkedin.com/in/example",
      github_url: "https://github.com/example",
      portfolio_url: "",
    });
    expect(screen.queryByText(LOADING)).not.toBeInTheDocument();
    expect(screen.queryByText(EMPTY)).not.toBeInTheDocument();
    expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
  });

  it("shows an error when the profile cannot be loaded", async () => {
    vi.mocked(getProfile).mockResolvedValue({
      data: undefined,
      error: { detail: "Internal Server Error" },
      response: new Response(null, { status: 500 }),
    });

    renderProfilePage();

    expect(await screen.findByText(ERROR)).toBeInTheDocument();
    expect(screen.queryByText(LOADING)).not.toBeInTheDocument();
    expect(screen.queryByText(EMPTY)).not.toBeInTheDocument();
    expect(screen.queryByRole("form", { name: "Profile" })).not.toBeInTheDocument();
  });
});
