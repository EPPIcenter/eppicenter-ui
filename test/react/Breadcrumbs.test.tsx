import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumbs } from "../../src/react";

const ITEMS = [
  { label: "Sequencing runs", href: "/sequencing-runs" },
  { label: "2026-11-Run042", href: "/sequencing-runs/42" },
  { label: "Analysis" },
];

describe("Breadcrumbs", () => {
  it("is a navigation named Breadcrumb with an ordered list of crumbs", () => {
    render(<Breadcrumbs items={ITEMS} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav).toHaveClass("app-breadcrumbs");
    expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
  });

  it("links every crumb but the last, which is the current page", () => {
    render(<Breadcrumbs items={ITEMS} />);
    expect(screen.getByRole("link", { name: "Sequencing runs" })).toHaveAttribute("href", "/sequencing-runs");
    expect(screen.getByRole("link", { name: "2026-11-Run042" })).toHaveAttribute("href", "/sequencing-runs/42");
    expect(screen.queryByRole("link", { name: "Analysis" })).not.toBeInTheDocument();
    expect(screen.getByText("Analysis")).toHaveAttribute("aria-current", "page");
  });

  it("never links the last crumb, even with an href, and hides the separators", () => {
    render(<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Settings", href: "/settings" }]} />);
    expect(screen.queryByRole("link", { name: "Settings" })).not.toBeInTheDocument();
    const separators = document.querySelectorAll(".app-breadcrumbs__separator");
    expect(separators).toHaveLength(1);
    expect(separators[0]).toHaveAttribute("aria-hidden", "true");
  });

  it("draws links with the app's link component and takes another name", () => {
    render(
      <Breadcrumbs
        label="You are here"
        items={ITEMS}
        renderLink={({ href, className, children }) => (
          <a href={href} className={className} data-router="yes">
            {children}
          </a>
        )}
      />,
    );
    expect(screen.getByRole("navigation", { name: "You are here" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Sequencing runs" });
    expect(link).toHaveAttribute("data-router", "yes");
    expect(link).toHaveClass("app-breadcrumbs__link");
  });
});
