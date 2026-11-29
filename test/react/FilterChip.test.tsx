import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FilterChip } from "../../src/react";

describe("FilterChip", () => {
  it("shows its label and value as text when it has no action", () => {
    render(<FilterChip label="Study" value="Any Study" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    const chip = screen.getByText("Study").closest(".app-chip");
    expect(chip).toHaveTextContent("Study Any Study");
    expect(chip).not.toHaveClass("app-chip--active");
  });

  it("is a button that opens the app's picker when given onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<FilterChip label="Tool" value="Any tool" onClick={onClick} aria-haspopup="listbox" aria-expanded={false} />);
    const body = screen.getByRole("button", { name: "Tool Any tool" });
    expect(body).toHaveAttribute("aria-haspopup", "listbox");
    expect(body).toHaveAttribute("aria-expanded", "false");
    expect(body).toHaveAttribute("type", "button");
    await user.click(body);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("draws an active filter in the accent tint with a named remove button", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<FilterChip label="Tags" value="northmere" active onRemove={onRemove} />);
    expect(screen.getByText("Tags").closest(".app-chip")).toHaveClass("app-chip--active");
    await user.click(screen.getByRole("button", { name: "Remove Tags filter" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("takes a remove label when the label is not text", () => {
    render(<FilterChip label={<b>Settings</b>} value="chains >= 4" active onRemove={() => {}} removeLabel="Remove chains >= 4" />);
    expect(screen.getByRole("button", { name: "Remove chains >= 4" })).toBeInTheDocument();
  });

  it("draws the add-a-filter chip with a hidden plus sign", () => {
    render(<FilterChip label="Filter" add onClick={() => {}} />);
    const body = screen.getByRole("button", { name: "Filter" });
    expect(body.closest(".app-chip")).toHaveClass("app-chip--add");
    expect(body.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
