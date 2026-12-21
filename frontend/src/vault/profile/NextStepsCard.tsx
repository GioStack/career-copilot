import { ArrowRight, Check, Circle } from "lucide-react";
import type { ProfileRead } from "../../client";
import { profileCompleteness } from "./completeness";

type NextStepsCardProps = {
  profile: ProfileRead | null;
};

// What to do after the profile, in the order we suggest it.
const STEPS = [
  { name: "Fill in your profile", description: "The details at the top of every CV" },
  { name: "Add your experience", description: "Jobs, roles and what you achieved" },
  { name: "Add your education", description: "Degrees and where you studied" },
  { name: "Add your skills", description: "Languages, tools, frameworks" },
  { name: "Tailor your first CV", description: "Paste a job ad, get a CV for it" },
];

export default function NextStepsCard({ profile }: NextStepsCardProps) {
  // Only the profile can be done so far; the other steps need their own pages first.
  const isProfileDone = profileCompleteness(profile).percent === 100;
  const nextStep = isProfileDone ? 1 : 0;

  return (
    <section
      aria-label="Next steps"
      className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
    >
      <h2 className="text-xs font-semibold tracking-wider text-ink-3 uppercase">Next steps</h2>
      <p className="mt-1 text-sm text-ink-2">
        Fill your vault once. Every tailored CV is built from it.
      </p>
      <ol className="mt-4 flex flex-col gap-2">
        {STEPS.map((step, index) => {
          const isDone = index === 0 && isProfileDone;
          const isNext = index === nextStep;

          return (
            <li
              key={step.name}
              aria-current={isNext ? "step" : undefined}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${isNext ? "border-accent bg-accent-soft" : "border-line"}`}
            >
              {isDone ? (
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-white">
                  <Check className="size-3" />
                </span>
              ) : (
                <Circle className="size-5 shrink-0 text-ink-3" />
              )}
              <div className="min-w-0 flex-1">
                <h3
                  className={`text-sm font-semibold ${isDone ? "text-ink-3 line-through" : "text-ink"}`}
                >
                  {step.name}
                </h3>
                {isDone ? (
                  <p className="sr-only">Done</p>
                ) : (
                  <p className="text-xs text-ink-3">{step.description}</p>
                )}
              </div>
              {!isDone && <ArrowRight className="size-4 shrink-0 text-ink-3" />}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
