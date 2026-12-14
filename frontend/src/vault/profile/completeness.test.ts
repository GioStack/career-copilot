import { describe, expect, it } from "vitest";
import type { ProfileRead } from "../../client";
import { profileCompleteness } from "./completeness";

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

describe("profileCompleteness", () => {
  it("is 100% when every field is filled", () => {
    expect(profileCompleteness(FULL_PROFILE)).toEqual({ percent: 100, missing: [] });
  });

  it("lists the empty fields", () => {
    expect(profileCompleteness({ ...FULL_PROFILE, phone: null, portfolio_url: null })).toEqual({
      percent: 80,
      missing: ["Phone", "Portfolio URL"],
    });
  });

  it("is 0% when there is no profile yet", () => {
    expect(profileCompleteness(null)).toEqual({
      percent: 0,
      missing: [
        "Full name",
        "Headline",
        "Location",
        "Birth date",
        "Email",
        "Phone",
        "LinkedIn URL",
        "GitHub URL",
        "Portfolio URL",
        "About",
      ],
    });
  });
});
