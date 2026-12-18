import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Sidebar from "./Sidebar";

const COMING_SOON = [
  "Home",
  "Experience",
  "Achievements",
  "Education",
  "Skills",
  "Projects",
  "Languages",
];

const ALL_SECTIONS = ["Profile", ...COMING_SOON];

describe("Sidebar", () => {
  it("marks Profile as the current page", () => {
    render(<Sidebar />);

    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute("aria-current", "page");
  });

  it("disables the sections that do not have a page yet", () => {
    render(<Sidebar />);

    for (const name of COMING_SOON) {
      expect(screen.getByRole("button", { name })).toBeDisabled();
    }
  });

  it("opens to show the section names", async () => {
    const user = userEvent.setup();
    render(<Sidebar />);

    for (const name of ALL_SECTIONS) {
      expect(screen.queryByText(name)).not.toBeInTheDocument();
    }
    expect(screen.queryByText("Career Copilot")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open sidebar" }));

    for (const name of ALL_SECTIONS) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(screen.getByText("Career Copilot")).toBeInTheDocument();
  });

  it("stays open after a refresh", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Sidebar />);
    await user.click(screen.getByRole("button", { name: "Open sidebar" }));

    //Like reloading this page
    unmount();
    render(<Sidebar />);

    expect(screen.getByText("Profile")).toBeInTheDocument();
  });
});
