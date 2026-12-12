import {
  Briefcase,
  Folder,
  Globe,
  GraduationCap,
  House,
  type LucideIcon,
  Trophy,
  User,
  Wrench,
} from "lucide-react";

type Section = {
  label: string;
  icon: LucideIcon;
  current?: boolean;
};

// One item per vault section. Only Profile has a page so far.
const SECTIONS: Section[] = [
  { label: "Home", icon: House },
  { label: "Profile", icon: User, current: true },
  { label: "Experience", icon: Briefcase },
  { label: "Achievements", icon: Trophy },
  { label: "Education", icon: GraduationCap },
  { label: "Skills", icon: Wrench },
  { label: "Projects", icon: Folder },
  { label: "Languages", icon: Globe },
];

export default function Sidebar() {
  return (
    <aside className="flex w-20 flex-col items-center gap-2 border-r border-line bg-surface py-5">
      <span className="mb-6 flex size-10 items-center justify-center rounded-xl bg-ink text-base font-bold text-white">
        C
      </span>
      <nav aria-label="Vault" className="flex flex-col gap-2">
        {SECTIONS.map(({ label, icon: Icon, current }) =>
          current ? (
            <a
              key={label}
              href="/"
              aria-label={label}
              aria-current="page"
              className="flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent"
            >
              <Icon className="size-5" />
            </a>
          ) : (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={`${label} (coming soon)`}
              disabled
              className="flex size-11 items-center justify-center rounded-xl text-ink-3 disabled:cursor-not-allowed"
            >
              <Icon className="size-5" />
            </button>
          ),
        )}
      </nav>
    </aside>
  );
}
