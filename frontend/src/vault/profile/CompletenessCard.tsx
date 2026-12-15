import type { ProfileRead } from "../../client";
import { profileCompleteness } from "./completeness";

type CompletenessCardProps = {
  profile: ProfileRead | null;
};

export default function CompletenessCard({ profile }: CompletenessCardProps) {
  const { percent, missing } = profileCompleteness(profile);

  return (
    <section
      aria-label="Profile completeness"
      className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
    >
      <div className="flex items-center gap-4">
        <div
          className="grid size-16 shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-accent) ${percent}%, var(--color-line) 0)`,
          }}
        >
          <span className="grid size-12 place-items-center rounded-full bg-surface text-sm font-bold text-ink">
            {percent}%
          </span>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink">Complete your profile</h2>
          <p className="text-xs text-ink-2">These fields are still empty.</p>
        </div>
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {missing.map((label) => (
          <li key={label} className="flex items-center gap-2 text-sm text-ink-2">
            <span className="size-1.5 rounded-full bg-ink-3" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
