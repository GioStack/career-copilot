import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { getProfile, type ProfileRead, putProfile } from "../../client";
import ProfilePage from "./ProfilePage";

vi.mock("../../client");

const LOADING = "Loading your profile...";
const EMPTY = "No profile yet";
const SAVED = "Saved just now";
const ERROR = "Could not load your profile.";
const SECTIONS = ["Identity", "Contact", "Links", "About"];
const SAVE_ERROR = "Could not save your profile.";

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

// What the backend returns after saving only the three required fields.
const SAVED_PROFILE: ProfileRead = {
  id: "00000000-0000-0000-0000-000000000001",
  full_name: "Example Person",
  headline: "Backend Developer",
  email: "person@example.com",
  phone: null,
  location: null,
  about: null,
  linkedin_url: null,
  github_url: null,
  portfolio_url: null,
  birth_date: null,
};

// The backend answers 404 when no profile has been saved yet.
function mockNoProfile() {
  vi.mocked(getProfile).mockResolvedValue({
    data: undefined,
    error: { detail: "Profile not found" },
    response: new Response(null, { status: 404 }),
  });
}

function renderProfilePage() {
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <ProfilePage />
    </QueryClientProvider>,
  );
  return queryClient;
}

describe("ProfilePage", () => {
  describe("loading the profile", () => {
    it("shows that it is loading the profile while the request is pending", () => {
      // Never resolves, so the page stays in its loading state.
      vi.mocked(getProfile).mockReturnValue(new Promise<never>(() => {}));

      renderProfilePage();

      expect(screen.getByText(LOADING)).toBeInTheDocument();
      expect(screen.queryByText(EMPTY)).not.toBeInTheDocument();
      expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
      expect(screen.queryByRole("form", { name: "Profile" })).not.toBeInTheDocument();
    });

    it("shows an empty form when there is no profile yet", async () => {
      mockNoProfile();

      renderProfilePage();

      // A 404 is not an error for this page: it means the profile is still to be created.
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

    it("groups the fields into sections", async () => {
      vi.mocked(getProfile).mockResolvedValue({ data: PROFILE, error: undefined });

      renderProfilePage();

      await screen.findByRole("form", { name: "Profile" });
      for (const title of SECTIONS) {
        expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
      }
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

    it("keeps the form when reloading the profile fails", async () => {
      vi.mocked(getProfile)
        .mockResolvedValueOnce({ data: PROFILE, error: undefined })
        .mockResolvedValueOnce({
          data: undefined,
          error: { detail: "Internal Error" },
          response: new Response(null, { status: 500 }),
        });

      const queryClient = renderProfilePage();
      await screen.findByRole("form", { name: "Profile" });

      // Like coming back to the tab while the backend is stopped.
      await queryClient.refetchQueries({ queryKey: ["profile"] });
      // Give React a moment to show the result of the failed reload.
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)));

      expect(screen.getByRole("form", { name: "Profile" })).toBeInTheDocument();
      expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
    });

    it("shows the next steps", async () => {
      vi.mocked(getProfile).mockResolvedValue({ data: PROFILE, error: undefined });

      renderProfilePage();

      expect(await screen.findByRole("region", { name: "Next steps" })).toBeInTheDocument();
    });
  });

  describe("profile completeness", () => {
    it("shows how complete the profile is and which fields are empty", async () => {
      vi.mocked(getProfile).mockResolvedValue({ data: PROFILE, error: undefined });

      renderProfilePage();

      const card = await screen.findByRole("region", { name: "Profile completeness" });
      expect(within(card).getByText("80%")).toBeInTheDocument();
      expect(within(card).getByText("Phone")).toBeInTheDocument();
      expect(within(card).getByText("Portfolio URL")).toBeInTheDocument();
    });

    it("says when the profile is complete", async () => {
      vi.mocked(getProfile).mockResolvedValue({
        data: { ...PROFILE, phone: "+30 2310 000000", portfolio_url: "https://example.com" },
        error: undefined,
      });

      renderProfilePage();

      const card = await screen.findByRole("region", { name: "Profile completeness" });
      expect(within(card).getByText("100%")).toBeInTheDocument();
      expect(within(card).getByText("Profile complete")).toBeInTheDocument();
      expect(within(card).queryByText("These fields are still empty.")).not.toBeInTheDocument();
    });
  });

  describe("saving the profile", () => {
    it("saves the profile when the form is submitted", async () => {
      mockNoProfile();
      vi.mocked(putProfile).mockResolvedValue({ data: SAVED_PROFILE, error: undefined });
      const user = userEvent.setup();

      renderProfilePage();

      await user.type(await screen.findByLabelText("Full name"), "Example Person");
      await user.type(screen.getByLabelText("Headline"), "Backend Developer");
      await user.type(screen.getByLabelText("Email"), "person@example.com");
      await user.click(screen.getByRole("button", { name: "Save changes" }));

      // Empty optional fields are sent as null, not as empty strings.
      await waitFor(() =>
        expect(putProfile).toHaveBeenCalledWith({
          body: {
            full_name: "Example Person",
            headline: "Backend Developer",
            email: "person@example.com",
            phone: null,
            location: null,
            birth_date: null,
            about: null,
            linkedin_url: null,
            github_url: null,
            portfolio_url: null,
          },
          throwOnError: true,
        }),
      );
    });

    it("shows that the profile was saved", async () => {
      mockNoProfile();
      vi.mocked(putProfile).mockResolvedValue({ data: SAVED_PROFILE, error: undefined });
      const user = userEvent.setup();

      renderProfilePage();

      await user.type(await screen.findByLabelText("Full name"), "Example Person");
      await user.type(screen.getByLabelText("Headline"), "Backend Developer");
      await user.type(screen.getByLabelText("Email"), "person@example.com");
      await user.click(screen.getByRole("button", { name: "Save changes" }));

      expect(await screen.findByText(SAVED)).toBeInTheDocument();
      expect(screen.queryByText(EMPTY)).not.toBeInTheDocument();
    });

    it("disables the save button while saving", async () => {
      mockNoProfile();
      vi.mocked(putProfile).mockReturnValue(new Promise<never>(() => {}));

      const user = userEvent.setup();
      renderProfilePage();
      await user.click(await screen.findByRole("button", { name: "Save changes" }));

      await waitFor(() => expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled());
    });

    it("shows an error when saving fails", async () => {
      mockNoProfile();
      vi.mocked(putProfile).mockRejectedValue(new Error("Unprocessable Entity"));

      renderProfilePage();

      const user = userEvent.setup();
      await user.click(await screen.findByRole("button", { name: "Save changes" }));
      expect(await screen.findByText(SAVE_ERROR)).toBeInTheDocument();
      expect(screen.queryByText(SAVED)).not.toBeInTheDocument();
    });
  });
});
