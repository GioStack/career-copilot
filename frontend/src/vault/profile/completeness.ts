import type { Profile, ProfileRead } from "../../client";

type Completeness = {
  percent: number;
  missing: string[];
};

const FIELDS: { name: keyof Profile; label: string }[] = [
  { name: "full_name", label: "Full name" },
  { name: "headline", label: "Headline" },
  { name: "location", label: "Location" },
  { name: "birth_date", label: "Birth date" },
  { name: "email", label: "Email" },
  { name: "phone", label: "Phone" },
  { name: "linkedin_url", label: "LinkedIn URL" },
  { name: "github_url", label: "GitHub URL" },
  { name: "portfolio_url", label: "Portfolio URL" },
  { name: "about", label: "About" },
];

export function profileCompleteness(profile: ProfileRead | null): Completeness {
  const missing = FIELDS.filter((field) => !profile?.[field.name]).map((field) => field.label);
  const filled = FIELDS.length - missing.length;

  return { percent: Math.round((filled / FIELDS.length) * 100), missing };
}
