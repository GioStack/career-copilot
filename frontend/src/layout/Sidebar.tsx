import {
  Briefcase,
  Folder,
  Globe,
  GraduationCap,
  House,
  type LucideIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Trophy,
  User,
  Wrench,
} from "lucide-react";

import { useState } from "react";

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

type ServerStatus = "connecting" | "connected" | "unreachable";

// The text and colours for each server status.
const STATUS = {
  connecting: { text: "Connecting to the server...", color: "text-ink-3", dot: "bg-ink-3" },
  connected: { text: "Server: connected", color: "text-accent", dot: "bg-accent" },
  unreachable: {
    text: "Server: unreachable. Is just dev running?",
    color: "text-error",
    dot: "bg-error",
  },
};

type SidebarProps = {
  serverStatus: ServerStatus;
};

export default function Sidebar({ serverStatus }: SidebarProps) {
  const status = STATUS[serverStatus];
  const [isOpen, setIsOpen] = useState(() => localStorage.getItem("sidebar-open") === "true");
  function toggle() {
    setIsOpen(!isOpen);
    localStorage.setItem("sidebar-open", String(!isOpen));
  }
  return (
    <aside
      className={`flex flex-col gap-2 border-r border-line bg-surface px-4.5 py-5 ${isOpen ? "w-56" : "w-20"}`}
    >
      <div className="mb-6 flex items-center gap-3">
        <img src="/favicon.svg" alt="Career Copilot" className="size-10" />
        {isOpen && <span className="text-base font-bold text-ink">Career Copilot</span>}
      </div>
      <nav aria-label="Vault" className="flex flex-col gap-2">
        {SECTIONS.map(({ label, icon: Icon, current }) =>
          current ? (
            <a
              key={label}
              href="/"
              aria-label={label}
              aria-current="page"
              className="flex h-11 items-center gap-3 rounded-xl bg-accent-soft px-3 text-accent"
            >
              <Icon className="size-5" />
              {isOpen && <span className="text-sm font-medium">{label}</span>}
            </a>
          ) : (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={`${label} (coming soon)`}
              disabled
              className="flex h-11 items-center gap-3 rounded-xl px-3 text-ink-3 disabled:cursor-not-allowed"
            >
              <Icon className="size-5" />
              {isOpen && <span className="text-sm font-medium">{label}</span>}
            </button>
          ),
        )}
      </nav>
      <button
        type="button"
        aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
        onClick={toggle}
        className="mt-auto flex h-11 items-center gap-3 rounded-xl px-3 text-ink-3 hover:bg-canvas hover:text-ink"
      >
        {isOpen ? <PanelLeftClose className="size-5" /> : <PanelLeftOpen className="size-5" />}
        {isOpen && <span className="text-sm font-medium">Collapse</span>}
      </button>

      <p
        title={status.text}
        className={`flex items-center gap-3 border-t border-line px-3 pt-3 text-xs font-semibold ${status.color}`}
      >
        <span className="grid size-5 shrink-0 place-items-center">
          <span className={`size-2 rounded-full ${status.dot}`} />
        </span>
        <span className={isOpen ? "" : "sr-only"}>{status.text}</span>
      </p>
    </aside>
  );
}
