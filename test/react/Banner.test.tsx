import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Banner, Button } from "../../src/react";

describe("Banner", () => {
  it("is a region named by its title, info unless given a tone", () => {
    render(<Banner title="Registered">The PMO is in SampleDB.</Banner>);
    const banner = screen.getByRole("region", { name: "Registered" });
    expect(banner).toHaveClass("app-banner", "app-tone-info");
    expect(screen.getByRole("heading", { level: 2, name: "Registered" })).toHaveClass("app-banner__title");
    expect(screen.getByText("The PMO is in SampleDB.")).toHaveClass("app-banner__text");
  });

  it("takes a tone, an icon hidden from screen readers, and actions", () => {
    render(
      <Banner
        tone="warning"
        title="Held for review"
        icon={<svg data-testid="icon" />}
        actions={<Button>Override and register</Button>}
      >
        The Control check gave Fail.
      </Banner>,
    );
    const banner = screen.getByRole("region", { name: "Held for review" });
    expect(banner).toHaveClass("app-tone-warning");
    const icon = screen.getByTestId("icon").parentElement;
    expect(icon).toHaveClass("app-banner__icon");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(banner.firstElementChild).toBe(icon);
    const action = screen.getByRole("button", { name: "Override and register" });
    expect(action.parentElement).toHaveClass("app-banner__actions");
    expect(banner.lastElementChild).toBe(action.parentElement);
  });

  it("renders the title as another heading level or a paragraph", () => {
    const { rerender } = render(<Banner title="Draft" titleAs="h3" />);
    expect(screen.getByRole("heading", { level: 3, name: "Draft" })).toBeInTheDocument();
    rerender(<Banner title="Draft" titleAs="p" />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Draft" })).toBeInTheDocument();
  });

  it("leaves out the text and actions when not given, and passes attributes through", () => {
    render(<Banner title="Saved" tone="success" className="mt-4" data-testid="b" />);
    const banner = screen.getByTestId("b");
    expect(banner).toHaveClass("app-banner", "app-tone-success", "mt-4");
    expect(banner.querySelector(".app-banner__text, .app-banner__actions, .app-banner__icon")).toBeNull();
  });

  it("lets the caller make it an alert", () => {
    render(<Banner title="4 errors must be fixed" tone="danger" role="alert" />);
    expect(screen.getByRole("alert")).toHaveAccessibleName("4 errors must be fixed");
  });
});
