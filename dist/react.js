// src/react/Banner.tsx
import { useId } from "react";

// src/react/classes.ts
function join(...classes) {
  return classes.filter(Boolean).join(" ");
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

// src/react/Banner.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function Banner({
  tone = "info",
  title,
  titleAs: Title = "h2",
  icon,
  actions,
  className,
  children,
  ...rest
}) {
  const titleId = useId();
  return /* @__PURE__ */ jsxs("section", { "aria-labelledby": titleId, className: join("app-banner", toneClassName(tone), className), ...rest, children: [
    icon != null && /* @__PURE__ */ jsx("span", { className: "app-banner__icon", "aria-hidden": "true", children: icon }),
    /* @__PURE__ */ jsxs("div", { className: "app-banner__body", children: [
      /* @__PURE__ */ jsx(Title, { id: titleId, className: "app-banner__title", children: title }),
      children != null && /* @__PURE__ */ jsx("div", { className: "app-banner__text", children })
    ] }),
    actions != null && /* @__PURE__ */ jsx("div", { className: "app-banner__actions", children: actions })
  ] });
}

// src/react/Button.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var BUTTON_VARIANTS = ["primary", "secondary", "ghost", "danger", "danger-secondary", "link"];
function buttonClassName(variant = "primary", options) {
  return join(
    "app-button",
    `app-button--${variant}`,
    options?.size === "sm" && "app-button--sm",
    options?.loading && "app-button--loading",
    options?.className
  );
}
function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  type = "button",
  children,
  ...rest
}) {
  return /* @__PURE__ */ jsxs2(
    "button",
    {
      type,
      disabled: disabled || loading,
      "aria-busy": loading || void 0,
      className: buttonClassName(variant, { size, loading, className }),
      ...rest,
      children: [
        loading && /* @__PURE__ */ jsx2(Spinner, {}),
        children
      ]
    }
  );
}
function Spinner() {
  return /* @__PURE__ */ jsxs2("svg", { className: "app-button__spinner", xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", "aria-hidden": true, children: [
    /* @__PURE__ */ jsx2("circle", { opacity: "0.25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }),
    /* @__PURE__ */ jsx2(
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
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function EmptyState({ title, description, action, titleAs: Title = "p", className }) {
  return /* @__PURE__ */ jsxs3("div", { className: join("app-panel-message", className), children: [
    /* @__PURE__ */ jsx3(Title, { className: "app-panel-message__title", children: title }),
    description != null && /* @__PURE__ */ jsx3("p", { className: "app-panel-message__description", children: description }),
    action != null && /* @__PURE__ */ jsx3("div", { className: "app-panel-message__actions", children: action })
  ] });
}

// src/react/FilterChip.tsx
import { Fragment, jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
function FilterChip({
  label,
  value,
  active = false,
  onRemove,
  removeLabel,
  add = false,
  className,
  onClick,
  ...rest
}) {
  const content = /* @__PURE__ */ jsxs4(Fragment, { children: [
    add && /* @__PURE__ */ jsx4(Plus, {}),
    /* @__PURE__ */ jsx4("span", { className: "app-chip__label", children: label }),
    value != null && /* @__PURE__ */ jsxs4(Fragment, { children: [
      " ",
      /* @__PURE__ */ jsx4("span", { className: "app-chip__value", children: value })
    ] })
  ] });
  const removeName = removeLabel ?? (typeof label === "string" ? `Remove ${label} filter` : "Remove filter");
  return /* @__PURE__ */ jsxs4("span", { className: join("app-chip", active && "app-chip--active", add && "app-chip--add", className), children: [
    onClick ? /* @__PURE__ */ jsx4("button", { type: "button", className: "app-chip__body", onClick, ...rest, children: content }) : /* @__PURE__ */ jsx4("span", { className: "app-chip__body", children: content }),
    onRemove && /* @__PURE__ */ jsx4("button", { type: "button", className: "app-chip__remove", "aria-label": removeName, onClick: onRemove, children: /* @__PURE__ */ jsx4("svg", { viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx4("path", { d: "M3 3l6 6M9 3L3 9" }) }) })
  ] });
}
function Plus() {
  return /* @__PURE__ */ jsx4("svg", { className: "app-chip__plus", viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx4("path", { d: "M6 2.5v7M2.5 6h7" }) });
}

// src/react/Modal.tsx
import { useEffect, useId as useId2, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
function Modal(props) {
  if (!props.isOpen || typeof document === "undefined") return null;
  return /* @__PURE__ */ jsx5(OpenModal, { ...props });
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
  const titleId = useId2();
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
    /* @__PURE__ */ jsxs5(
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
          /* @__PURE__ */ jsx5("div", { className: join("app-modal__backdrop", backdropClassName), "aria-hidden": true }),
          /* @__PURE__ */ jsx5("div", { className: join("app-modal__frame", placement === "top" && "app-modal__frame--top"), children: /* @__PURE__ */ jsx5(
            "div",
            {
              ref: panelRef,
              role: "dialog",
              "aria-modal": "true",
              "aria-labelledby": title != null ? titleId : void 0,
              "aria-label": title == null ? ariaLabel : void 0,
              tabIndex: -1,
              className: join("app-modal__panel", `app-modal__panel--${size}`, panelClassName),
              children: /* @__PURE__ */ jsxs5("div", { className: join("app-modal__content", contentClassName), children: [
                showHeader && /* @__PURE__ */ jsxs5("div", { className: "app-modal__header", children: [
                  title != null && /* @__PURE__ */ jsx5("h2", { id: titleId, className: join("app-modal__title", titleClassName), children: title }),
                  showCloseButton && /* @__PURE__ */ jsx5(
                    "button",
                    {
                      type: "button",
                      className: "app-modal__close",
                      onClick: close,
                      "aria-label": "Close",
                      disabled: closeDisabled,
                      children: /* @__PURE__ */ jsx5(CloseIcon, {})
                    }
                  )
                ] }),
                children,
                footer != null && /* @__PURE__ */ jsx5("div", { className: "app-modal__footer", children: footer })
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
  return /* @__PURE__ */ jsx5("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ jsx5("path", { d: "M5 5l10 10M15 5L5 15", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round" }) });
}

// src/react/PageError.tsx
import { jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
function PageError({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  titleAs: Title = "p",
  className
}) {
  return /* @__PURE__ */ jsxs6("div", { role: "alert", className: join("app-panel-message", className), children: [
    /* @__PURE__ */ jsx6(Title, { className: "app-panel-message__title", children: title }),
    /* @__PURE__ */ jsx6("p", { className: "app-panel-message__description", children: message }),
    onRetry && /* @__PURE__ */ jsx6("div", { className: "app-panel-message__actions", children: /* @__PURE__ */ jsx6(Button, { variant: "secondary", onClick: onRetry, children: retryLabel }) })
  ] });
}

// src/react/Pill.tsx
import { jsx as jsx7, jsxs as jsxs7 } from "react/jsx-runtime";
function Pill({ tone = "neutral", icon, className, children, ...rest }) {
  return /* @__PURE__ */ jsxs7("span", { className: join("app-pill", toneClassName(tone), icon != null && "app-pill--with-icon", className), ...rest, children: [
    icon != null && /* @__PURE__ */ jsx7("span", { className: "app-pill__icon", "aria-hidden": "true", children: icon }),
    children
  ] });
}

// src/react/SectionMessage.tsx
import { jsx as jsx8 } from "react/jsx-runtime";
function SectionMessage({ message, variant = "loading", align = "center", className }) {
  return /* @__PURE__ */ jsx8(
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

// src/react/SegmentedControl.tsx
import { useRef as useRef2 } from "react";
import { jsx as jsx9 } from "react/jsx-runtime";
function SegmentedControl({
  label,
  options,
  value,
  onChange,
  size = "md",
  className
}) {
  const refs = useRef2([]);
  const enabled = options.map((o, i) => o.disabled ? -1 : i).filter((i) => i >= 0);
  const selected = options.findIndex((o) => o.value === value);
  const tabStop = selected >= 0 && !options[selected]?.disabled ? selected : enabled[0] ?? -1;
  function move(event, from) {
    const at = enabled.indexOf(from);
    let next;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = enabled[(at + 1) % enabled.length];
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = enabled[(at - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    if (next === void 0) return;
    event.preventDefault();
    const option = options[next];
    if (option === void 0) return;
    refs.current[next]?.focus();
    if (option.value !== value) onChange(option.value);
  }
  return /* @__PURE__ */ jsx9("div", { role: "radiogroup", "aria-label": label, className: join("app-segmented", size === "sm" && "app-segmented--sm", className), children: options.map((option, index) => {
    const checked = option.value === value;
    return /* @__PURE__ */ jsx9(
      "button",
      {
        ref: (el) => {
          refs.current[index] = el;
        },
        type: "button",
        role: "radio",
        "aria-checked": checked,
        disabled: option.disabled,
        tabIndex: index === tabStop ? 0 : -1,
        className: join("app-segmented__option", checked && "app-segmented__option--checked"),
        onClick: () => {
          if (!checked) onChange(option.value);
        },
        onKeyDown: (event) => move(event, index),
        children: option.label
      },
      option.value
    );
  }) });
}

// src/react/SidePanel.tsx
import { useId as useId3 } from "react";
import { jsx as jsx10, jsxs as jsxs8 } from "react/jsx-runtime";
function SidePanel({
  title,
  titleAs: Title = "h2",
  eyebrow,
  onClose,
  closeLabel = "Close",
  footer,
  className,
  children,
  ...rest
}) {
  const titleId = useId3();
  return /* @__PURE__ */ jsxs8("aside", { "aria-labelledby": titleId, className: join("app-side-panel", className), ...rest, children: [
    /* @__PURE__ */ jsxs8("div", { className: "app-side-panel__header", children: [
      /* @__PURE__ */ jsxs8("div", { className: "app-side-panel__heading", children: [
        eyebrow != null && /* @__PURE__ */ jsx10("div", { className: "app-side-panel__eyebrow", children: eyebrow }),
        /* @__PURE__ */ jsx10(Title, { id: titleId, className: "app-side-panel__title", children: title })
      ] }),
      onClose && /* @__PURE__ */ jsx10("button", { type: "button", className: "app-side-panel__close", "aria-label": closeLabel, onClick: onClose, children: /* @__PURE__ */ jsx10("svg", { viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx10("path", { d: "M5 5l10 10M15 5L5 15" }) }) })
    ] }),
    /* @__PURE__ */ jsx10("div", { className: "app-side-panel__body", children }),
    footer != null && /* @__PURE__ */ jsx10("div", { className: "app-side-panel__footer", children: footer })
  ] });
}

// src/react/Steps.tsx
import { jsx as jsx11, jsxs as jsxs9 } from "react/jsx-runtime";
function Steps({ steps, current, className, "aria-label": ariaLabel = "Progress", ...rest }) {
  return /* @__PURE__ */ jsx11("ol", { "aria-label": ariaLabel, className: join("app-steps", className), ...rest, children: steps.map((label, index) => {
    const state = index < current ? "done" : index === current ? "current" : "upcoming";
    return (
      // Steps are positional and never reorder, so the index is a stable key.
      /* @__PURE__ */ jsxs9("li", { className: `app-steps__step app-steps__step--${state}`, "aria-current": state === "current" ? "step" : void 0, children: [
        /* @__PURE__ */ jsx11("span", { className: "app-steps__marker", "aria-hidden": "true", children: state === "done" ? /* @__PURE__ */ jsx11(Check, {}) : index + 1 }),
        /* @__PURE__ */ jsxs9("span", { className: "app-steps__text", children: [
          /* @__PURE__ */ jsx11("span", { className: "app-steps__state", children: stateLabel(state, index) }),
          /* @__PURE__ */ jsx11("span", { className: "app-steps__label", children: label })
        ] })
      ] }, index)
    );
  }) });
}
function stateLabel(state, index) {
  if (state === "done") return "Done";
  if (state === "current") return "Current step";
  return `Step ${index + 1}`;
}
function Check() {
  return /* @__PURE__ */ jsx11("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ jsx11("path", { d: "M5 13l4 4L19 7" }) });
}

// src/react/Tabs.tsx
import { useId as useId4, useRef as useRef3 } from "react";
import { jsx as jsx12, jsxs as jsxs10 } from "react/jsx-runtime";
function Tabs({
  tabs,
  value,
  onChange,
  label,
  children,
  className,
  panelClassName
}) {
  const baseId = useId4();
  const listRef = useRef3(null);
  const hasPanel = children !== void 0 && children !== null;
  const tabId = (v) => `${baseId}-tab-${v}`;
  const panelId = `${baseId}-panel`;
  const enabled = tabs.filter((t) => !t.disabled);
  const select = (next) => {
    if (!next) return;
    onChange(next.value);
    listRef.current?.querySelector(`#${CSS.escape(tabId(next.value))}`)?.focus();
  };
  const onKeyDown = (event) => {
    const at = enabled.findIndex((t) => t.value === value);
    const step = (by) => enabled[(at + by + enabled.length) % enabled.length];
    const moves = {
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      Home: () => enabled[0],
      End: () => enabled[enabled.length - 1]
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    select(move());
  };
  return /* @__PURE__ */ jsxs10("div", { className: join("app-tabs", className), children: [
    /* @__PURE__ */ jsx12("div", { ref: listRef, role: "tablist", "aria-label": label, className: "app-tabs__list", onKeyDown, children: tabs.map((t) => {
      const selected = t.value === value;
      return /* @__PURE__ */ jsxs10(
        "button",
        {
          id: tabId(t.value),
          type: "button",
          role: "tab",
          "aria-selected": selected,
          "aria-controls": hasPanel && selected ? panelId : void 0,
          tabIndex: selected ? 0 : -1,
          disabled: t.disabled,
          className: join("app-tabs__tab", selected && "app-tabs__tab--active"),
          onClick: () => onChange(t.value),
          children: [
            t.label,
            t.count != null && /* @__PURE__ */ jsx12("span", { className: "app-tabs__count", children: t.count }),
            t.badge
          ]
        },
        t.value
      );
    }) }),
    hasPanel && /* @__PURE__ */ jsx12(
      "div",
      {
        id: panelId,
        role: "tabpanel",
        "aria-labelledby": tabId(value),
        tabIndex: 0,
        className: join("app-tabs__panel", panelClassName),
        children
      }
    )
  ] });
}
export {
  BUTTON_VARIANTS,
  Banner,
  Button,
  EmptyState,
  FilterChip,
  Modal,
  PageError,
  Pill,
  SectionMessage,
  SegmentedControl,
  SidePanel,
  Steps,
  TONES,
  Tabs,
  buttonClassName,
  toneClassName
};
