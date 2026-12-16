import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NextStepsCard from "./NextStepsCard";

const STEPS = [
  "Fill in your profile",
  "Add your experience",
  "Add your education",
  "Add your skills",
  "Tailor your first CV",
];

describe("NextStepsCard", () => {
  it("lists the next steps in order", () => {
    render(<NextStepsCard />);

    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(STEPS);
  });
});
