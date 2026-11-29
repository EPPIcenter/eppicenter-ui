import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EmptyState, PageError, SectionMessage } from "../../src/react";

describe("SectionMessage", () => {
  it("announces loading politely", () => {
    render(<SectionMessage message="Loading timeline…" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading timeline…");
  });

  it("announces an error as an alert, in the danger colour", () => {
    render(<SectionMessage variant="error" message="Could not load the timeline." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Could not load the timeline.");
    expect(alert).toHaveClass("app-section-message--error");
  });
});

describe("SectionMessage alignment", () => {
  it("is a centred block by default", () => {
    render(<SectionMessage message="Loading…" />);
    expect(screen.getByRole("status")).not.toHaveClass("app-section-message--start");
  });

  it("can sit inline at the start of a dense section", () => {
    render(<SectionMessage variant="error" align="start" message="Cannot load runs." />);
    expect(screen.getByRole("alert")).toHaveClass("app-section-message--start");
  });
});

describe("EmptyState", () => {
  it("shows the title, description and action", () => {
    render(<EmptyState title="No runs yet" description="Upload a run to start." action={<a href="/runs/new">New run</a>} />);
    expect(screen.getByText("No runs yet")).toBeInTheDocument();
    expect(screen.getByText("Upload a run to start.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "New run" })).toBeInTheDocument();
  });

  it("leaves out the parts it is not given", () => {
    const { container } = render(<EmptyState title="Nothing here" />);
    expect(container.querySelector(".app-panel-message__description")).toBeNull();
    expect(container.querySelector(".app-panel-message__actions")).toBeNull();
  });
});

describe("titleAs", () => {
  it("keeps the title a paragraph by default", () => {
    render(<EmptyState title="No runs yet" />);
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("makes the EmptyState title a heading of the given level", () => {
    render(<EmptyState title="No runs yet" titleAs="h2" />);
    expect(screen.getByRole("heading", { level: 2, name: "No runs yet" })).toHaveClass("app-panel-message__title");
  });

  it("makes the PageError title a heading of the given level", () => {
    render(<PageError title="Settings unavailable" message="Try again later." titleAs="h3" />);
    expect(screen.getByRole("heading", { level: 3, name: "Settings unavailable" })).toBeInTheDocument();
  });
});

describe("PageError", () => {
  it("is an alert with a default title", () => {
    render(<PageError message="The server did not answer." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(alert).toHaveTextContent("The server did not answer.");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers a retry when given one", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<PageError title="Run not found" message="It may have been deleted." onRetry={onRetry} retryLabel="Reload" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Run not found");
    await user.click(screen.getByRole("button", { name: "Reload" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
