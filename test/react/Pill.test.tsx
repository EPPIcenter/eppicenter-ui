import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pill, TONES, toneClassName } from "../../src/react";

describe("Pill", () => {
  it("is neutral unless given a tone", () => {
    render(<Pill>Draft</Pill>);
    expect(screen.getByText("Draft")).toHaveClass("app-pill", "app-tone-neutral");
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
