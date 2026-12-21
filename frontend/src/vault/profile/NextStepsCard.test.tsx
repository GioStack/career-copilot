import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ProfileRead } from "../../client";
import NextStepsCard from "./NextStepsCard";

const STEPS = [
  "Fill in your profile",
  "Add your experience",
  "Add your education",
  "Add your skills",
  "Tailor your first CV",
];

const FULL_PROFILE: ProfileRead = {
  id: "00000000-0000-0000-0000-000000000001",
  full_name: "Example Person",
  headline: "Backend Developer",
  email: "person@example.com",
  phone: "+30 2310 000000",
  location: "Thessaloniki, Greece",
  about: "Builds small, well-tested services.",
  linkedin_url: "https://linkedin.com/in/example",
  github_url: "https://github.com/example",
  portfolio_url: "https://example.com",
  birth_date: "1990-01-15",
};

describe("NextStepsCard", () => {
  it("lists the next steps in order", () => {
    render(<NextStepsCard profile={null} />);

    const names = screen.getAllByRole("heading", { level: 3 });
    expect(names.map((name) => name.textContent)).toEqual(STEPS);
  });

  it("starts with the profile while it is not complete", () => {
    render(<NextStepsCard profile={{ ...FULL_PROFILE, phone: null }} />);

    const [profile] = screen.getAllByRole("listitem");
    expect(profile).toHaveAttribute("aria-current", "step");
    expect(within(profile).queryByText("Done")).not.toBeInTheDocument();
  });

  it("marks the profile as done and moves on when it is complete", () => {
    render(<NextStepsCard profile={FULL_PROFILE} />);

    const [profile, experience] = screen.getAllByRole("listitem");
    expect(within(profile).getByText("Done")).toBeInTheDocument();
    expect(profile).not.toHaveAttribute("aria-current");
    expect(experience).toHaveAttribute("aria-current", "step");
    expect(within(experience).queryByText("Done")).not.toBeInTheDocument();
  });
});
