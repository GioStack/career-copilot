import { Circle } from "lucide-react";

// What to do after the profile, in the order we suggest it.
const STEPS = [
  "Fill in your profile",
  "Add your experience",
  "Add your education",
  "Add your skills",
  "Tailor your first CV",
];

export default function NextStepsCard() {
  return (
    <section
      aria-label="Next steps"
      className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
    >
      <h2 className="text-sm font-semibold text-ink">Next steps</h2>
      <ol className="mt-3 flex flex-col gap-2">
        {STEPS.map((step) => (
          <li key={step} className="flex items-center gap-2 text-sm text-ink-2">
            <Circle className="size-4 text-ink-3" />
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}
