import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pill, Tabs, type TabItem } from "../../src/react";

type Section = "check" | "plan" | "execution" | "artifacts" | "other";

const TABS: TabItem<Section>[] = [
  { value: "check", label: "Control check", badge: <Pill tone="danger">Fail</Pill> },
  { value: "plan", label: "Plan" },
  { value: "execution", label: "Execution", disabled: true },
  { value: "artifacts", label: "Data artifacts" },
  { value: "other", label: "Other analyses", count: 2 },
];

function Harness({ initial = "check" as Section, withPanel = true }) {
  const [value, setValue] = useState<Section>(initial);
  return (
    <Tabs label="Analysis sections" tabs={TABS} value={value} onChange={setValue}>
      {withPanel ? <p>Panel for {value}</p> : undefined}
    </Tabs>
  );
}

const tab = (name: RegExp | string) => screen.getByRole("tab", { name });

describe("Tabs", () => {
  it("renders a labelled tab list with the selected tab marked", () => {
    render(<Harness />);
    expect(screen.getByRole("tablist", { name: "Analysis sections" })).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(tab(/Control check/)).toHaveAttribute("aria-selected", "true");
    expect(tab("Plan")).toHaveAttribute("aria-selected", "false");
    expect(tab(/Control check/)).toHaveClass("app-tabs__tab--active");
  });

  it("separates the label from the count and badge in each tab's accessible name", () => {
    render(<Harness />);
    expect(screen.getByRole("tab", { name: "Other analyses 2" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Control check Fail" })).toBeInTheDocument();
  });

  it("shows a count badge and a custom badge inside their tabs", () => {
    render(<Harness />);
    expect(tab(/Other analyses/)).toHaveTextContent("2");
    expect(tab(/Other analyses/).querySelector(".app-tabs__count")).toHaveTextContent("2");
    expect(tab(/Control check/)).toHaveTextContent("Fail");
  });

  it("selects a tab on click and shows its panel, linked to the tab", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(tab("Plan"));
    expect(tab("Plan")).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel", { name: "Plan" });
    expect(panel).toHaveTextContent("Panel for plan");
    expect(tab("Plan")).toHaveAttribute("aria-controls", panel.id);
  });

  it("leaves out the panel and aria-controls when given no children", () => {
    render(<Harness withPanel={false} />);
    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(tab(/Control check/)).not.toHaveAttribute("aria-controls");
  });

  it("does not select a disabled tab", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs label="Sections" tabs={TABS} value="check" onChange={onChange} />);
    await user.click(tab("Execution"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("puts only the selected tab in the Tab order", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <Harness initial="plan" />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Before" }));
    await user.tab();
    expect(tab("Plan")).toHaveFocus();
    expect(tab(/Control check/)).toHaveAttribute("tabindex", "-1");
  });

  it("moves and selects with the arrow keys, skipping disabled tabs and wrapping", async () => {
    const user = userEvent.setup();
    render(<Harness initial="plan" />);
    tab("Plan").focus();

    await user.keyboard("{ArrowRight}");
    expect(tab("Data artifacts")).toHaveFocus();
    expect(tab("Data artifacts")).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(tab(/Control check/)).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(tab(/Other analyses/)).toHaveFocus();

    await user.keyboard("{Home}");
    expect(tab(/Control check/)).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{End}");
    expect(tab(/Other analyses/)).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel for other");
  });
});
