import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Steps } from "../../src/react";

const STEPS = ["Describe the Sequencing run", "Pick files and plate map", "Review Preflight", "Upload or adopt", "Registered"];

function items() {
  return within(screen.getByRole("list")).getAllByRole("listitem");
}

describe("Steps", () => {
  it("is a list named Progress, one item per step", () => {
    render(<Steps steps={STEPS} current={2} />);
    expect(screen.getByRole("list", { name: "Progress" })).toHaveClass("app-steps");
    expect(items()).toHaveLength(5);
  });

  it("marks steps before current done, current with aria-current, and the rest upcoming, in words", () => {
    render(<Steps steps={STEPS} current={2} />);
    const [first, second, third, fourth] = items();
    expect(first).toHaveClass("app-steps__step--done");
    expect(first).toHaveTextContent("DoneDescribe the Sequencing run");
    expect(second).toHaveClass("app-steps__step--done");
    expect(third).toHaveClass("app-steps__step--current");
    expect(third).toHaveAttribute("aria-current", "step");
    expect(third).toHaveTextContent("Current stepReview Preflight");
    expect(fourth).toHaveClass("app-steps__step--upcoming");
    expect(fourth).toHaveTextContent("Step 4Upload or adopt");
    expect(items().filter((li) => li.hasAttribute("aria-current"))).toHaveLength(1);
  });

  it("shows every step done when current is past the last", () => {
    render(<Steps steps={STEPS} current={STEPS.length} />);
    for (const li of items()) expect(li).toHaveClass("app-steps__step--done");
    expect(items().some((li) => li.hasAttribute("aria-current"))).toBe(false);
  });

  it("hides the number or check marker from screen readers", () => {
    render(<Steps steps={STEPS} current={1} />);
    const [done, current] = items();
    const doneMarker = done.querySelector(".app-steps__marker");
    expect(doneMarker).toHaveAttribute("aria-hidden", "true");
    expect(doneMarker?.querySelector("svg")).not.toBeNull();
    expect(current.querySelector(".app-steps__marker")).toHaveTextContent("2");
  });

  it("takes another name and passes attributes through", () => {
    render(<Steps steps={STEPS} current={0} aria-label="Ingest steps" className="mt-4" />);
    expect(screen.getByRole("list", { name: "Ingest steps" })).toHaveClass("app-steps", "mt-4");
  });

  it("is horizontal unless asked to stack", () => {
    const { rerender } = render(<Steps steps={STEPS} current={0} />);
    expect(screen.getByRole("list")).not.toHaveClass("app-steps--vertical");
    rerender(<Steps steps={STEPS} current={0} orientation="vertical" />);
    expect(screen.getByRole("list")).toHaveClass("app-steps", "app-steps--vertical");
  });
});
