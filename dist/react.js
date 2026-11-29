// src/react/classes.ts
function join(...classes) {
  return classes.filter(Boolean).join(" ");
}

// src/react/Button.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var BUTTON_VARIANTS = ["primary", "secondary", "ghost", "danger"];
function buttonClassName(variant = "primary", options) {
  return join("app-button", `app-button--${variant}`, options?.loading && "app-button--loading", options?.className);
}
function Button({
  variant = "primary",
  loading = false,
  disabled,
  className,
  type = "button",
  children,
  ...rest
}) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type,
      disabled: disabled || loading,
      "aria-busy": loading || void 0,
      className: buttonClassName(variant, { loading, className }),
      ...rest,
      children: [
        loading && /* @__PURE__ */ jsx(Spinner, {}),
        children
      ]
    }
  );
}
function Spinner() {
  return /* @__PURE__ */ jsxs("svg", { className: "app-button__spinner", xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", "aria-hidden": true, children: [
    /* @__PURE__ */ jsx("circle", { opacity: "0.25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }),
    /* @__PURE__ */ jsx(
      "path",
      {
        opacity: "0.75",
        fill: "currentColor",
        d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      }
    )
  ] });
}

// src/react/EmptyState.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function EmptyState({ title, description, action, titleAs: Title = "p", className }) {
  return /* @__PURE__ */ jsxs2("div", { className: join("app-panel-message", className), children: [
    /* @__PURE__ */ jsx2(Title, { className: "app-panel-message__title", children: title }),
    description != null && /* @__PURE__ */ jsx2("p", { className: "app-panel-message__description", children: description }),
    action != null && /* @__PURE__ */ jsx2("div", { className: "app-panel-message__actions", children: action })
  ] });
}

// src/react/Modal.tsx
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function Modal(props) {
  if (!props.isOpen || typeof document === "undefined") return null;
  return /* @__PURE__ */ jsx3(OpenModal, { ...props });
}
var FOCUSABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])"
].join(",");
var stack = [];
var scrollLocks = 0;
var overflowBeforeLock = "";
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
  backdropClassName
}) {
  const titleId = useId();
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const pressStartedOutside = useRef(false);
  const [returnFocusTo] = useState(() => document.activeElement);
  const latest = useRef({ onClose, closeDisabled });
  latest.current = { onClose, closeDisabled };
  useEffect(() => {
    const entry = {};
    stack.push(entry);
    lockScroll();
    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) panel.focus();
    const onKeyDown = (event) => {
      if (stack[stack.length - 1] !== entry || !panel) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (!latest.current.closeDisabled) latest.current.onClose();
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
  const isOutsidePanel = (event) => {
    const target = event.target;
    return Boolean(overlayRef.current?.contains(target) && !panelRef.current?.contains(target));
  };
  const close = () => {
    if (!closeDisabled) onClose();
  };
  const showHeader = title != null || showCloseButton && !closeDisabled;
  return createPortal(
    /* @__PURE__ */ jsxs3(
      "div",
      {
        ref: overlayRef,
        className: join("app-modal", overlayClassName),
        onMouseDown: (event) => {
          pressStartedOutside.current = isOutsidePanel(event);
        },
        onClick: (event) => {
          if (pressStartedOutside.current && isOutsidePanel(event)) close();
          pressStartedOutside.current = false;
        },
        children: [
          /* @__PURE__ */ jsx3("div", { className: join("app-modal__backdrop", backdropClassName), "aria-hidden": true }),
          /* @__PURE__ */ jsx3("div", { className: join("app-modal__frame", placement === "top" && "app-modal__frame--top"), children: /* @__PURE__ */ jsx3(
            "div",
            {
              ref: panelRef,
              role: "dialog",
              "aria-modal": "true",
              "aria-labelledby": title != null ? titleId : void 0,
              "aria-label": title == null ? ariaLabel : void 0,
              tabIndex: -1,
              className: join("app-modal__panel", `app-modal__panel--${size}`, panelClassName),
              children: /* @__PURE__ */ jsxs3("div", { className: join("app-modal__content", contentClassName), children: [
                showHeader && /* @__PURE__ */ jsxs3("div", { className: "app-modal__header", children: [
                  title != null && /* @__PURE__ */ jsx3("h2", { id: titleId, className: join("app-modal__title", titleClassName), children: title }),
                  showCloseButton && /* @__PURE__ */ jsx3(
                    "button",
                    {
                      type: "button",
                      className: "app-modal__close",
                      onClick: close,
                      "aria-label": "Close",
                      disabled: closeDisabled,
                      children: /* @__PURE__ */ jsx3(CloseIcon, {})
                    }
                  )
                ] }),
                children,
                footer != null && /* @__PURE__ */ jsx3("div", { className: "app-modal__footer", children: footer })
              ] })
            }
          ) })
        ]
      }
    ),
    document.body
  );
}
function keepTabInside(event, panel) {
  const focusable = Array.from(panel.querySelectorAll(FOCUSABLE)).filter(
    (el) => !el.closest("[inert], [hidden]")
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
  return /* @__PURE__ */ jsx3("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ jsx3("path", { d: "M5 5l10 10M15 5L5 15", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round" }) });
}

// src/react/PageError.tsx
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
function PageError({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  titleAs: Title = "p",
  className
}) {
  return /* @__PURE__ */ jsxs4("div", { role: "alert", className: join("app-panel-message", className), children: [
    /* @__PURE__ */ jsx4(Title, { className: "app-panel-message__title", children: title }),
    /* @__PURE__ */ jsx4("p", { className: "app-panel-message__description", children: message }),
    onRetry && /* @__PURE__ */ jsx4("div", { className: "app-panel-message__actions", children: /* @__PURE__ */ jsx4(Button, { variant: "secondary", onClick: onRetry, children: retryLabel }) })
  ] });
}

// src/react/tone.ts
var TONES = [
  "success",
  "danger",
  "warning",
  "info",
  "neutral",
  "category-1",
  "category-2",
  "category-3",
  "category-4",
  "category-5",
  "category-6"
];
function toneClassName(tone) {
  return `app-tone-${tone}`;
}

// src/react/Pill.tsx
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
function Pill({ tone = "neutral", icon, className, children, ...rest }) {
  return /* @__PURE__ */ jsxs5("span", { className: join("app-pill", toneClassName(tone), icon != null && "app-pill--with-icon", className), ...rest, children: [
    icon != null && /* @__PURE__ */ jsx5("span", { className: "app-pill__icon", "aria-hidden": "true", children: icon }),
    children
  ] });
}

// src/react/SectionMessage.tsx
import { jsx as jsx6 } from "react/jsx-runtime";
function SectionMessage({ message, variant = "loading", align = "center", className }) {
  return /* @__PURE__ */ jsx6(
    "div",
    {
      role: variant === "error" ? "alert" : "status",
      className: join(
        "app-section-message",
        variant === "error" && "app-section-message--error",
        align === "start" && "app-section-message--start",
        className
      ),
      children: message
    }
  );
}
export {
  BUTTON_VARIANTS,
  Button,
  EmptyState,
  Modal,
  PageError,
  Pill,
  SectionMessage,
  TONES,
  buttonClassName,
  toneClassName
};
