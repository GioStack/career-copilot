import type { ProfileRead } from "../../client";
import { profileCompleteness } from "./completeness";

type CompletenessCardProps = {
  profile: ProfileRead | null;
};

export default function CompletenessCard({ profile }: CompletenessCardProps) {
  const { percent, missing } = profileCompleteness(profile);
  const isComplete = percent === 100;

  return (
    <section
      aria-label="Profile completeness"
      className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
    >
      <div className="flex items-center gap-4">
        <div
          className="grid size-24 shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-accent) ${percent}%, var(--color-line) 0)`,
          }}
        >
          <span className="grid size-20 place-items-center rounded-full bg-surface text-xl font-bold text-ink">
            {percent}%
          </span>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink">
            {isComplete ? "Profile complete" : "Complete your profile"}
          </h2>
          {isComplete && <p className="mt-0.5 text-xs text-ink-2">Every field is filled in.</p>}
        </div>
      </div>
      {!isComplete && (
        <>
          <p className="mt-6 text-xs text-ink-2">These fields are still empty.</p>
          <ul className="mt-2 flex flex-col gap-2">
            {missing.map((label) => (
              <li key={label} className="flex items-center gap-2 text-sm text-ink-2">
                <span className="size-1.5 rounded-full bg-ink-3" />
                {label}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
