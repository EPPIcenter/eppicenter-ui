import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, BUTTON_VARIANTS, buttonClassName } from "../../src/react";

describe("Button", () => {
  it("renders its label and handles a click", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is a plain button, not a submit button, unless told otherwise", () => {
    render(
      <>
        <Button>Cancel</Button>
        <Button type="submit">Send</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveAttribute("type", "button");
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("type", "submit");
  });

  it("is disabled and marked busy while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Working
      </Button>,
    );
    const button = screen.getByRole("button", { name: /working/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("uses the primary variant by default and appends the caller's classes", () => {
    render(<Button className="w-full">Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).toHaveClass("app-button", "app-button--primary", "w-full");
  });

  it("applies the requested variant", () => {
    render(<Button variant="danger">Delete</Button>);
    expect(screen.getByRole("button", { name: "Delete" })).toHaveClass("app-button--danger");
  });

  it("is medium unless asked to be small", () => {
    render(
      <>
        <Button>Normal</Button>
        <Button size="sm" variant="danger-secondary">
          Remove
        </Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Normal" })).not.toHaveClass("app-button--sm");
    expect(screen.getByRole("button", { name: "Remove" })).toHaveClass(
      "app-button",
      "app-button--danger-secondary",
      "app-button--sm",
    );
  });

  it("passes aria-pressed through for an on/off button", () => {
    render(
      <Button variant="secondary" size="sm" aria-pressed>
        Show table
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Show table", pressed: true })).toBeInTheDocument();
  });

  it("can read as a link and still be a button", () => {
    render(<Button variant="link">Northmere baseline</Button>);
    const button = screen.getByRole("button", { name: "Northmere baseline" });
    expect(button).toHaveClass("app-button--link");
    expect(button).toHaveAttribute("type", "button");
  });
});

describe("buttonClassName", () => {
  it("gives a link the look of a button", () => {
    expect(buttonClassName("secondary", { className: "whitespace-nowrap" })).toBe(
      "app-button app-button--secondary whitespace-nowrap",
    );
    expect(buttonClassName(undefined, { loading: true })).toBe("app-button app-button--primary app-button--loading");
    expect(buttonClassName("link", { size: "sm" })).toBe("app-button app-button--link app-button--sm");
  });
});

describe("components/button.css", () => {
  // A string path: under jsdom, URL is jsdom's, which node:fs does not accept.
  const css = readFileSync(fileURLToPath(import.meta.resolve("../../src/components/button.css")), "utf8");

  it.each(BUTTON_VARIANTS)("styles the %s variant", (variant) => {
    expect(css).toContain(`.app-button--${variant} {`);
  });

  it("styles the small size", () => {
    expect(css).toContain(".app-button--sm {");
  });

  it("styles an on/off button that is on", () => {
    expect(css).toContain('.app-button[aria-pressed="true"]');
  });
});
