import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "../../src/react";

function backdrops() {
  return document.body.querySelectorAll<HTMLElement>(".app-modal__backdrop");
}

describe("Modal", () => {
  it("renders nothing when closed", () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()} title="Test">
        Body
      </Modal>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders a labelled dialog with its body and footer", () => {
    render(
      <Modal isOpen onClose={vi.fn()} title="Delete run" footer={<button type="button">Delete</button>}>
        <p>This cannot be undone.</p>
      </Modal>,
    );
    const dialog = screen.getByRole("dialog", { name: "Delete run" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("heading", { name: "Delete run" })).toBeInTheDocument();
    expect(screen.getByText("This cannot be undone.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("takes its accessible name from ariaLabel when it has no title", () => {
    render(
      <Modal isOpen onClose={vi.fn()} ariaLabel="Choose a plate">
        Body
      </Modal>,
    );
    expect(screen.getByRole("dialog", { name: "Choose a plate" })).toBeInTheDocument();
  });

  it("closes from the backdrop, the close button and Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} title="Test">
        Body
      </Modal>,
    );
    await user.click(backdrops()[0]);
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("tells onClose which way the dialog was closed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} title="Search">
        Body
      </Modal>,
    );
    await user.keyboard("{Escape}");
    await user.click(backdrops()[0]);
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose.mock.calls).toEqual([["escape"], ["backdrop"], ["close-button"]]);
  });

  it("ignores all three while closeDisabled", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} title="Saving" closeDisabled>
        Body
      </Modal>,
    );
    await user.click(backdrops()[0]);
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Close" })).toBeDisabled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not close when a click inside the panel bubbles", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} title="Test">
        <p>Body text</p>
      </Modal>,
    );
    await user.click(screen.getByText("Body text"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("moves focus into the dialog, keeps Tab inside it, and gives focus back on close", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Modal isOpen={open} onClose={() => setOpen(false)} title="Edit" footer={<button type="button">Save</button>}>
            <input aria-label="Name" />
          </Modal>
        </>
      );
    }
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Open" });
    await user.click(opener);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("leaves focus on a field that asked for it", () => {
    render(
      <Modal isOpen onClose={vi.fn()} title="Rename">
        <input aria-label="Name" autoFocus />
      </Modal>,
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
  });

  it("stops the page scrolling while open, and restores it after", () => {
    document.body.style.overflow = "scroll";
    const { rerender } = render(
      <Modal isOpen onClose={vi.fn()} title="Test">
        Body
      </Modal>,
    );
    expect(document.body.style.overflow).toBe("hidden");
    rerender(
      <Modal isOpen={false} onClose={vi.fn()} title="Test">
        Body
      </Modal>,
    );
    expect(document.body.style.overflow).toBe("scroll");
    document.body.style.overflow = "";
  });

  it("closes only the top dialog on Escape when two are open", async () => {
    const user = userEvent.setup();
    const closeOuter = vi.fn();
    const closeInner = vi.fn();
    const { rerender } = render(
      <>
        <Modal isOpen onClose={closeOuter} title="Outer">
          Outer body
        </Modal>
        <Modal isOpen onClose={closeInner} title="Inner">
          Inner body
        </Modal>
      </>,
    );
    await user.keyboard("{Escape}");
    expect(closeInner).toHaveBeenCalledOnce();
    expect(closeOuter).not.toHaveBeenCalled();
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <Modal isOpen onClose={closeOuter} title="Outer">
          Outer body
        </Modal>
        <Modal isOpen={false} onClose={closeInner} title="Inner">
          Inner body
        </Modal>
      </>,
    );
    expect(document.body.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(closeOuter).toHaveBeenCalledOnce();
  });

  it("centres the panel unless placed at the top", () => {
    const { rerender } = render(
      <Modal isOpen onClose={vi.fn()} ariaLabel="Command palette">
        Body
      </Modal>,
    );
    const frame = () => screen.getByRole("dialog").parentElement;
    expect(frame()).toHaveClass("app-modal__frame");
    expect(frame()).not.toHaveClass("app-modal__frame--top");
    rerender(
      <Modal isOpen onClose={vi.fn()} ariaLabel="Command palette" placement="top">
        Body
      </Modal>,
    );
    expect(frame()).toHaveClass("app-modal__frame--top");
  });

  it("applies the size and the caller's classes", () => {
    render(
      <Modal isOpen onClose={vi.fn()} title="Wide" size="lg" panelClassName="extra" contentClassName="p-0">
        Body
      </Modal>,
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("app-modal__panel", "app-modal__panel--lg", "extra");
    expect(dialog.querySelector(".app-modal__content")).toHaveClass("p-0");
  });
});
