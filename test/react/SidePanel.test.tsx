import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, SidePanel } from "../../src/react";

describe("SidePanel", () => {
  it("is a complementary region named by its title, with an eyebrow and body", () => {
    render(
      <SidePanel eyebrow="Model run" title="01KAQ6XG7T2M9V4C8E1RZD5HWB">
        <p>Chain 2 of 4, default prior.</p>
      </SidePanel>,
    );
    const panel = screen.getByRole("complementary", { name: "01KAQ6XG7T2M9V4C8E1RZD5HWB" });
    expect(panel).toHaveClass("app-side-panel");
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("app-side-panel__title");
    expect(screen.getByText("Model run")).toHaveClass("app-side-panel__eyebrow");
    expect(screen.getByText("Chain 2 of 4, default prior.").parentElement).toHaveClass("app-side-panel__body");
  });

  it("has a close button only when given onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(<SidePanel title="Run" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(<SidePanel title="Run" onClose={onClose} closeLabel="Close Model run" />);
    await user.click(screen.getByRole("button", { name: "Close Model run" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("pins a footer below the body and passes attributes through", () => {
    render(
      <SidePanel title="Run" titleAs="h3" footer={<Button variant="secondary">Open Model run</Button>} className="h-full" data-testid="p" />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Run" })).toBeInTheDocument();
    const footer = screen.getByRole("button", { name: "Open Model run" }).parentElement;
    expect(footer).toHaveClass("app-side-panel__footer");
    const panel = screen.getByTestId("p");
    expect(panel).toHaveClass("app-side-panel", "h-full");
    expect(panel.lastElementChild).toBe(footer);
  });

  it("is docked unless inline, and puts header actions before the close button", () => {
    const { rerender } = render(<SidePanel title="Preview" data-testid="p" />);
    expect(screen.getByTestId("p")).not.toHaveClass("app-side-panel--inline");
    rerender(
      <SidePanel
        title="Preview"
        variant="inline"
        onClose={() => {}}
        actions={<Button size="sm">Start</Button>}
        data-testid="p"
      />,
    );
    expect(screen.getByTestId("p")).toHaveClass("app-side-panel", "app-side-panel--inline");
    const action = screen.getByRole("button", { name: "Start" });
    expect(action.parentElement).toHaveClass("app-side-panel__actions");
    expect(action.parentElement?.nextElementSibling).toBe(screen.getByRole("button", { name: "Close" }));
  });
});
