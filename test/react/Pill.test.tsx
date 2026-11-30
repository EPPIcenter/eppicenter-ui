import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pill, TONES, toneClassName } from "../../src/react";

describe("Pill", () => {
  it("is neutral unless given a tone", () => {
    render(<Pill>Draft</Pill>);
    expect(screen.getByText("Draft")).toHaveClass("app-pill", "app-tone-neutral");
  });

  it("is a tint unless asked to be solid", () => {
    render(
      <>
        <Pill tone="warning">Held</Pill>
        <Pill tone="warning" variant="solid">
          Archived
        </Pill>
      </>,
    );
    expect(screen.getByText("Held")).not.toHaveClass("app-pill--solid");
    expect(screen.getByText("Archived")).toHaveClass("app-pill", "app-tone-warning", "app-pill--solid");
  });

    it("takes the tone's class", () => {
    render(<Pill tone="danger">Fail</Pill>);
    expect(screen.getByText("Fail")).toHaveClass("app-pill", "app-tone-danger");
  });

  it("puts an icon before the label and hides it from screen readers", () => {
    render(
      <Pill tone="warning" icon={<svg data-testid="icon" />}>
        Held
      </Pill>,
    );
    const pill = screen.getByText("Held").closest(".app-pill");
    expect(pill).toHaveClass("app-pill--with-icon");
    const icon = screen.getByTestId("icon").parentElement;
    expect(icon).toHaveClass("app-pill__icon");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(pill?.firstElementChild).toBe(icon);
  });

  it("passes other attributes through and appends the caller's classes", () => {
    render(
      <Pill tone="success" title="All checks passed" className="ml-2">
        Pass
      </Pill>,
    );
    const pill = screen.getByText("Pass");
    expect(pill).toHaveAttribute("title", "All checks passed");
    expect(pill).toHaveClass("app-tone-success", "ml-2");
  });
});

describe("removable Pill", () => {
  it("has no remove button unless given onRemove", () => {
    render(<Pill>northmere</Pill>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("adds a labelled remove button that calls onRemove", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <Pill tone="category-2" onRemove={onRemove} removeLabel="Remove tag northmere">
        northmere
      </Pill>,
    );
    const pill = screen.getByText("northmere").closest(".app-pill");
    expect(pill).toHaveClass("app-pill--removable");
    await user.click(screen.getByText("northmere"));
    expect(onRemove).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Remove tag northmere" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("labels the remove button Remove when not told otherwise", () => {
    render(<Pill onRemove={vi.fn()}>Draft</Pill>);
    expect(screen.getByRole("button", { name: "Remove" })).toHaveAttribute("type", "button");
  });
});

describe("tones", () => {
  it("are the statuses, neutral, and the six categories", () => {
    expect(TONES).toEqual([
      "success",
      "danger",
      "warning",
      "info",
      "neutral",
      "category-1",
      "category-2",
      "category-3",
      "category-4",
      "category-5",
      "category-6",
    ]);
    expect(toneClassName("info")).toBe("app-tone-info");
  });

  const css = readFileSync(fileURLToPath(import.meta.resolve("../../src/components/tone.css")), "utf8");

  it.each(TONES)("%s sets all four tone variables", (tone) => {
    const rule = css.match(new RegExp(`\\.app-tone-${tone} \\{([^}]*)\\}`))?.[1] ?? "";
    for (const variable of ["--app-tone-text", "--app-tone-fill", "--app-tone-bg", "--app-tone-border"]) {
      expect(rule, `${tone} ${variable}`).toContain(`${variable}:`);
    }
  });
});
