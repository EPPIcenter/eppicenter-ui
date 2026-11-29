import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { join } from "./classes";

export type ModalSize = "sm" | "md" | "lg" | "xl";

/** How the dialog was asked to close. */
export type ModalCloseReason = "escape" | "backdrop" | "close-button";

export interface ModalProps {
  isOpen: boolean;
  /** Called with how the dialog was asked to close; a callback that takes no argument works too. */
  onClose: (reason: ModalCloseReason) => void;
  children: ReactNode;
  /** Shown in the header and used as the dialog's accessible name. Omit when the body supplies its own heading, and pass ariaLabel instead. */
  title?: ReactNode;
  /** Accessible name when there is no title. */
  ariaLabel?: string;
  /** Right-aligned row under the body, usually the dialog's buttons. */
  footer?: ReactNode;
  /** Maximum width: sm 32rem, md 42rem (default), lg 56rem, xl 72rem. */
  size?: ModalSize;
  /** center (default), or top: the panel sits near the top of the window, as a command palette does. */
  placement?: "center" | "top";
  /** While true, the backdrop, Escape and the close button do nothing; use it while a save is running. */
  closeDisabled?: boolean;
  showCloseButton?: boolean;
  /** Extra classes, added after the component's own so Tailwind utilities win. */
  panelClassName?: string;
  contentClassName?: string;
  titleClassName?: string;
  overlayClassName?: string;
  backdropClassName?: string;
}

/**
 * A dialog rendered into document.body. While open it moves focus inside and keeps Tab there,
 * stops the page behind it scrolling, and gives focus back to what had it when it closes.
 * When dialogs stack, Escape and Tab apply to the top one only.
 */
export function Modal(props: ModalProps) {
  if (!props.isOpen || typeof document === "undefined") return null;
  return <OpenModal {...props} />;
}

const FOCUSABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

// Open dialogs, oldest first. Only the last one answers Escape and Tab.
const stack: object[] = [];

let scrollLocks = 0;
let overflowBeforeLock = "";

function lockScroll() {
  if (scrollLocks++ === 0) {
    overflowBeforeLock = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
}

function unlockScroll() {
  if (--scrollLocks === 0) document.body.style.overflow = overflowBeforeLock;
}

function OpenModal({
  onClose,
  children,
  title,
  ariaLabel,
  footer,
  size = "md",
  placement = "center",
  closeDisabled = false,
  showCloseButton = true,
  panelClassName,
  contentClassName,
  titleClassName,
  overlayClassName,
  backdropClassName,
}: ModalProps) {
  const titleId = useId();
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pressStartedOutside = useRef(false);
  // Read during the first render, before anything inside the dialog (an autoFocus field) takes focus.
  const [returnFocusTo] = useState(() => document.activeElement as HTMLElement | null);

  const latest = useRef({ onClose, closeDisabled });
  latest.current = { onClose, closeDisabled };

  useEffect(() => {
    const entry = {};
    stack.push(entry);
    lockScroll();

    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) panel.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (stack[stack.length - 1] !== entry || !panel) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (!latest.current.closeDisabled) latest.current.onClose("escape");
      } else if (event.key === "Tab") {
        keepTabInside(event, panel);
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      stack.splice(stack.indexOf(entry), 1);
      unlockScroll();
      if (returnFocusTo?.isConnected) returnFocusTo.focus();
    };
  }, [returnFocusTo]);

  // Close on a click that starts and ends outside the panel, so a text selection dragged out of it does not close it.
  // The overlay check ignores clicks in content portalled elsewhere (dropdowns, a dialog on top), which React still bubbles here.
  const isOutsidePanel = (event: MouseEvent) => {
    const target = event.target as Node;
    return Boolean(overlayRef.current?.contains(target) && !panelRef.current?.contains(target));
  };

  const close = (reason: ModalCloseReason) => {
    if (!closeDisabled) onClose(reason);
  };

  const showHeader = title != null || (showCloseButton && !closeDisabled);

  return createPortal(
    <div
      ref={overlayRef}
      className={join("app-modal", overlayClassName)}
      onMouseDown={(event) => {
        pressStartedOutside.current = isOutsidePanel(event);
      }}
      onClick={(event) => {
        if (pressStartedOutside.current && isOutsidePanel(event)) close("backdrop");
        pressStartedOutside.current = false;
      }}
    >
      <div className={join("app-modal__backdrop", backdropClassName)} aria-hidden />
      <div className={join("app-modal__frame", placement === "top" && "app-modal__frame--top")}>
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title != null ? titleId : undefined}
          aria-label={title == null ? ariaLabel : undefined}
          tabIndex={-1}
          className={join("app-modal__panel", `app-modal__panel--${size}`, panelClassName)}
        >
          <div className={join("app-modal__content", contentClassName)}>
            {showHeader && (
              <div className="app-modal__header">
                {title != null && (
                  <h2 id={titleId} className={join("app-modal__title", titleClassName)}>
                    {title}
                  </h2>
                )}
                {showCloseButton && (
                  <button
                    type="button"
                    className="app-modal__close"
                    onClick={() => close("close-button")}
                    aria-label="Close"
                    disabled={closeDisabled}
                  >
                    <CloseIcon />
                  </button>
                )}
              </div>
            )}
            {children}
            {footer != null && <div className="app-modal__footer">{footer}</div>}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function keepTabInside(event: KeyboardEvent, panel: HTMLElement) {
  const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.closest("[inert], [hidden]"),
  );
  const active = document.activeElement;
  if (focusable.length === 0) {
    event.preventDefault();
    panel.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!panel.contains(active)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && (active === first || active === panel)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
