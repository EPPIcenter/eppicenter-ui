import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl, type SegmentedOption } from "../../src/react";

type Mode = "upload" | "adopt" | "skip";
const OPTIONS: SegmentedOption<Mode>[] = [
  { value: "upload", label: "Upload" },
  { value: "adopt", label: "Adopt" },
  { value: "skip", label: "Skip", disabled: true },
];

function Controlled({ onChange }: { onChange?: (v: Mode) => void }) {
  const [value, setValue] = useState<Mode>("upload");
  return (
    <SegmentedControl
      label="How to bring files in"
      options={OPTIONS}
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
    />
  );
}

describe("SegmentedControl", () => {
  it("is a named radio group with the chosen option checked", () => {
    render(<Controlled />);
    expect(screen.getByRole("radiogroup", { name: "How to bring files in" })).toHaveClass("app-segmented");
    expect(screen.getByRole("radio", { name: "Upload" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Adopt" })).toHaveAttribute("aria-checked", "false");
  });

  it("changes on click, and not when the chosen option is clicked again", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await user.click(screen.getByRole("radio", { name: "Upload" }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("radio", { name: "Adopt" }));
    expect(onChange).toHaveBeenCalledWith("adopt");
    expect(screen.getByRole("radio", { name: "Adopt" })).toHaveAttribute("aria-checked", "true");
  });

  it("has one Tab stop, on the chosen option", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <Controlled />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Before" }));
    await user.tab();
    expect(screen.getByRole("radio", { name: "Upload" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Adopt" })).toHaveAttribute("tabindex", "-1");
  });

  it("moves the choice with the arrow keys, Home and End, skipping disabled options", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await user.click(screen.getByRole("radio", { name: "Upload" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Adopt" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Adopt" })).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Upload" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("radio", { name: "Adopt" })).toHaveFocus();
    await user.keyboard("{Home}{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Adopt" })).toHaveFocus();
    expect(onChange.mock.calls.map(([v]) => v)).toEqual(["adopt", "upload", "adopt", "upload", "adopt"]);
  });

  it("takes the compact size", () => {
    render(<SegmentedControl label="View" size="sm" options={OPTIONS} value="adopt" onChange={() => {}} />);
    expect(screen.getByRole("radiogroup")).toHaveClass("app-segmented", "app-segmented--sm");
  });
});
