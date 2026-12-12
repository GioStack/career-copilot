import { render, screen } from "@testing-library/react";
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
});
