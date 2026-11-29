import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Sidebar, type SidebarLinkProps, type SidebarSection } from "../../src/react";

const icon = <svg data-testid="icon" />;

function sections(overrides: { exportActive?: boolean; onTutorial?: () => void } = {}): SidebarSection[] {
  return [
    {
      title: "Browse data",
      items: [
        { label: "Studies", href: "/studies", icon, active: true },
        { label: "Specimens", href: "/specimens", icon },
      ],
    },
    {
      title: "Operations",
      items: [
        {
          label: "Export",
          icon,
          children: [
            { label: "Multi-study export", href: "/export", active: overrides.exportActive },
            { label: "Barcode export", href: "/barcode-export" },
          ],
        },
        { label: "Start tutorial", icon, onClick: overrides.onTutorial ?? vi.fn() },
        { label: "Documentation", href: "https://docs.example.org", external: true, icon },
      ],
    },
  ];
}

describe("Sidebar", () => {
  it("renders a labelled navigation with titled sections and the header and footer", () => {
    render(<Sidebar label="Main" sections={sections()} header={<span>SampleDB</span>} footer={<span>Signed in</span>} />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("list", { name: "Browse data" })).toBeInTheDocument();
    expect(within(nav).getByRole("list", { name: "Operations" })).toBeInTheDocument();
    expect(screen.getByText("SampleDB")).toBeInTheDocument();
    expect(screen.getByText("Signed in")).toBeInTheDocument();
  });

  it("marks the active link as the current page", () => {
    render(<Sidebar label="Main" sections={sections()} />);
    expect(screen.getByRole("link", { name: "Studies" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Studies" })).toHaveClass("app-sidebar__link--active");
    expect(screen.getByRole("link", { name: "Specimens" })).not.toHaveAttribute("aria-current");
  });

  it("draws links with renderLink when given, so an app can use its router", () => {
    const renderLink = vi.fn(({ href, children, ...rest }: SidebarLinkProps) => (
      <a data-router="yes" href={`#${href}`} {...rest}>
        {children}
      </a>
    ));
    render(<Sidebar label="Main" sections={sections()} renderLink={renderLink} />);
    expect(screen.getByRole("link", { name: "Specimens" })).toHaveAttribute("data-router", "yes");
    expect(screen.getByRole("link", { name: "Specimens" })).toHaveAttribute("href", "#/specimens");
    expect(renderLink).toHaveBeenCalledWith(expect.objectContaining({ href: "/studies", "aria-current": "page" }));
  });

  it("opens external links in a new tab without renderLink", () => {
    const renderLink = vi.fn();
    render(<Sidebar label="Main" sections={sections()} renderLink={renderLink} />);
    const docs = screen.getByRole("link", { name: "Documentation" });
    expect(docs).toHaveAttribute("target", "_blank");
    expect(docs).toHaveAttribute("rel", "noopener noreferrer");
    expect(renderLink).not.toHaveBeenCalledWith(expect.objectContaining({ href: "https://docs.example.org" }));
  });

  it("runs an action item's onClick, and calls onNavigate for actions and links", async () => {
    const user = userEvent.setup();
    const onTutorial = vi.fn();
    const onNavigate = vi.fn();
    render(<Sidebar label="Main" sections={sections({ onTutorial })} onNavigate={onNavigate} />);
    await user.click(screen.getByRole("button", { name: "Start tutorial" }));
    expect(onTutorial).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("link", { name: "Specimens" }));
    expect(onNavigate).toHaveBeenCalledTimes(2);
  });

  it("keeps a group closed until opened, and toggles it", async () => {
    const user = userEvent.setup();
    render(<Sidebar label="Main" sections={sections()} />);
    const group = screen.getByRole("button", { name: "Export" });
    expect(group).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Barcode export" })).toBeNull();

    await user.click(group);
    expect(group).toHaveAttribute("aria-expanded", "true");
    const children = document.getElementById(group.getAttribute("aria-controls") ?? "");
    expect(children).not.toBeNull();
    expect(within(children!).getByRole("link", { name: "Barcode export" })).toBeInTheDocument();
  });

  it("opens a group that holds the active link, marks the group active, and still lets it close", async () => {
    const user = userEvent.setup();
    render(<Sidebar label="Main" sections={sections({ exportActive: true })} />);
    const group = screen.getByRole("button", { name: "Export" });
    expect(group).toHaveAttribute("aria-expanded", "true");
    expect(group).toHaveClass("app-sidebar__link--active");
    expect(screen.getByRole("link", { name: "Multi-study export" })).toHaveAttribute("aria-current", "page");
    await user.click(group);
    expect(group).toHaveAttribute("aria-expanded", "false");
  });

  it("hides item icons from screen readers", () => {
    render(<Sidebar label="Main" sections={sections()} />);
    expect(screen.getAllByTestId("icon")[0].parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it("shows a count and a badge after an item's label", () => {
    render(
      <Sidebar
        label="Main"
        sections={[
          {
            items: [
              { label: "Proposals", onClick: vi.fn(), count: 3 },
              { label: "Runs", href: "/runs", badge: <span data-testid="new">New</span> },
            ],
          },
        ]}
      />,
    );
    const proposals = screen.getByRole("button", { name: "Proposals 3" });
    expect(proposals.querySelector(".app-sidebar__count")).toHaveTextContent("3");
    expect(within(screen.getByRole("link", { name: "Runs New" })).getByTestId("new")).toBeInTheDocument();
  });

  it("lets an action say what it opens, with aria-expanded and aria-controls", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { rerender } = render(
      <Sidebar
        label="Main"
        sections={[{ items: [{ label: "Assistant", onClick: onToggle, expanded: false, controls: "assistant-drawer" }] }]}
      />,
    );
    const toggle = screen.getByRole("button", { name: "Assistant" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "assistant-drawer");
    await user.click(toggle);
    expect(onToggle).toHaveBeenCalledOnce();
    rerender(
      <Sidebar
        label="Main"
        sections={[{ items: [{ label: "Assistant", onClick: onToggle, expanded: true, controls: "assistant-drawer" }] }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Assistant" })).toHaveAttribute("aria-expanded", "true");
  });

  it("leaves aria-expanded off actions that do not open anything", () => {
    render(<Sidebar label="Main" sections={sections()} />);
    expect(screen.getByRole("button", { name: "Start tutorial" })).not.toHaveAttribute("aria-expanded");
  });
});
