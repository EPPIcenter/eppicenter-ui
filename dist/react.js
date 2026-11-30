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

// src/react/Breadcrumbs.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function Breadcrumbs({
  items,
  label = "Breadcrumb",
  renderLink = (props) => /* @__PURE__ */ jsx2(PlainLink, { ...props }),
  className
}) {
  const last = items.length - 1;
  return /* @__PURE__ */ jsx2("nav", { "aria-label": label, className: join("app-breadcrumbs", className), children: /* @__PURE__ */ jsx2("ol", { className: "app-breadcrumbs__list", children: items.map((item, index) => {
    const current = index === last;
    return (
      // Crumbs are positional and never reorder, so the index is a stable key.
      /* @__PURE__ */ jsxs2("li", { className: "app-breadcrumbs__item", children: [
        current || item.href === void 0 ? /* @__PURE__ */ jsx2(
          "span",
          {
            className: current ? "app-breadcrumbs__current" : "app-breadcrumbs__text",
            "aria-current": current ? "page" : void 0,
            children: item.label
          }
        ) : renderLink({ href: item.href, className: "app-breadcrumbs__link", children: item.label }),
        !current && /* @__PURE__ */ jsx2("span", { className: "app-breadcrumbs__separator", "aria-hidden": "true", children: "\u203A" })
      ] }, index)
    );
  }) }) });
}
function PlainLink({ href, children, ...rest }) {
  return /* @__PURE__ */ jsx2("a", { href, ...rest, children });
}

// src/react/Button.tsx
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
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
  return /* @__PURE__ */ jsxs3(
    "button",
    {
      type,
      disabled: disabled || loading,
      "aria-busy": loading || void 0,
      className: buttonClassName(variant, { size, loading, className }),
      ...rest,
      children: [
        loading && /* @__PURE__ */ jsx3(Spinner, {}),
        children
      ]
    }
  );
}
function Spinner() {
  return /* @__PURE__ */ jsxs3("svg", { className: "app-button__spinner", xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", "aria-hidden": true, children: [
    /* @__PURE__ */ jsx3("circle", { opacity: "0.25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }),
    /* @__PURE__ */ jsx3(
      "path",
      {
        opacity: "0.75",
        fill: "currentColor",
        d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      }
    )
  ] });
}

// src/react/DataTable.tsx
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var CONTROLS = "a, button, input, select, textarea, label, summary, [role='button'], [role='checkbox'], [role='link'], [role='menuitem']";
function DataTable({
  columns,
  rows,
  getRowKey,
  label,
  density = "normal",
  sort,
  onRowClick,
  empty = "No rows",
  selectedRowKey,
  getRowTone,
  getRowClassName,
  getRowAriaLabel,
  className
}) {
  const bodyRef = useRef(null);
  const { scrollRef, moreStart, moreEnd } = useSideScroll();
  const [focusIndex, setFocusIndex] = useState(0);
  const tabbable = Math.min(focusIndex, Math.max(rows.length - 1, 0));
  const focusRow = (index) => {
    const next = Math.max(0, Math.min(index, rows.length - 1));
    setFocusIndex(next);
    bodyRef.current?.querySelectorAll(":scope > tr")[next]?.focus();
  };
  const onRowKeyDown = (event, row, index) => {
    if (event.target !== event.currentTarget) return;
    const moves = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      focusRow(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick?.(row);
    }
  };
  const onRowMouseClick = (event, row, index) => {
    const control = event.target.closest(CONTROLS);
    if (control && event.currentTarget.contains(control)) return;
    setFocusIndex(index);
    onRowClick?.(row);
  };
  const cellClass = (column) => join(
    "app-table__cell",
    column.align === "end" && "app-table__cell--end",
    column.wrap && "app-table__cell--wrap",
    column.className
  );
  return /* @__PURE__ */ jsx4(
    "div",
    {
      ref: scrollRef,
      className: join(
        "app-table-scroll",
        moreStart && "app-table-scroll--more-start",
        moreEnd && "app-table-scroll--more-end",
        className
      ),
      children: /* @__PURE__ */ jsxs4("table", { "aria-label": label, className: join("app-table", density === "compact" && "app-table--compact"), children: [
        /* @__PURE__ */ jsx4("thead", { children: /* @__PURE__ */ jsx4("tr", { children: columns.map((column) => {
          const sorted = sort && sort.column === column.key ? sort.direction : void 0;
          const sortable = Boolean(column.sortable && sort);
          return /* @__PURE__ */ jsx4(
            "th",
            {
              scope: "col",
              "aria-sort": sorted,
              className: join(cellClass(column), sortable && "app-table__cell--sortable"),
              onClick: sortable ? () => sort.onChange(column.key, sorted === "ascending" ? "descending" : "ascending") : void 0,
              children: sortable ? /* @__PURE__ */ jsxs4("button", { type: "button", className: "app-table__sort", children: [
                column.label,
                /* @__PURE__ */ jsx4(SortIcon, { direction: sorted })
              ] }) : column.label
            },
            column.key
          );
        }) }) }),
        /* @__PURE__ */ jsx4("tbody", { ref: bodyRef, children: rows.length === 0 ? /* @__PURE__ */ jsx4("tr", { children: /* @__PURE__ */ jsx4("td", { colSpan: columns.length, className: "app-table__cell app-table__empty", children: empty }) }) : rows.map((row, index) => {
          const key = getRowKey(row);
          const selected = selectedRowKey !== void 0 && key === selectedRowKey;
          const tone = getRowTone?.(row);
          return /* @__PURE__ */ jsx4(
            "tr",
            {
              "aria-current": selected ? "true" : void 0,
              "aria-label": getRowAriaLabel?.(row),
              className: join(
                onRowClick && "app-table__row--clickable",
                selected && "app-table__row--selected",
                tone && "app-table__row--toned",
                tone && toneClassName(tone),
                getRowClassName?.(row)
              ) || void 0,
              tabIndex: onRowClick ? index === tabbable ? 0 : -1 : void 0,
              onClick: onRowClick ? (event) => onRowMouseClick(event, row, index) : void 0,
              onKeyDown: onRowClick ? (event) => onRowKeyDown(event, row, index) : void 0,
              children: columns.map((column) => /* @__PURE__ */ jsx4("td", { className: cellClass(column), children: column.cell ? column.cell(row) : display(row[column.key]) }, column.key))
            },
            key
          );
        }) })
      ] })
    }
  );
}
function display(value) {
  return value == null ? "" : String(value);
}
function SortIcon({ direction }) {
  return /* @__PURE__ */ jsx4(
    "svg",
    {
      className: join("app-table__sort-icon", direction && "app-table__sort-icon--active"),
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.75",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      children: direction === "descending" ? /* @__PURE__ */ jsx4("path", { d: "M4 6l4 4 4-4" }) : direction === "ascending" ? /* @__PURE__ */ jsx4("path", { d: "M4 10l4-4 4 4" }) : /* @__PURE__ */ jsx4("path", { d: "M5 6.5L8 3.5l3 3M5 9.5l3 3 3-3" })
    }
  );
}
function useSideScroll() {
  const scrollRef = useRef(null);
  const [moreStart, setMoreStart] = useState(false);
  const [moreEnd, setMoreEnd] = useState(false);
  const update = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setMoreStart(scrollLeft > 1);
    setMoreEnd(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [update]);
  return { scrollRef, moreStart, moreEnd };
}

// src/react/EmptyState.tsx
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
function EmptyState({ title, description, action, titleAs: Title = "p", className }) {
  return /* @__PURE__ */ jsxs5("div", { className: join("app-panel-message", className), children: [
    /* @__PURE__ */ jsx5(Title, { className: "app-panel-message__title", children: title }),
    description != null && /* @__PURE__ */ jsx5("p", { className: "app-panel-message__description", children: description }),
    action != null && /* @__PURE__ */ jsx5("div", { className: "app-panel-message__actions", children: action })
  ] });
}

// src/react/FilterChip.tsx
import { Fragment, jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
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
  const content = /* @__PURE__ */ jsxs6(Fragment, { children: [
    add && /* @__PURE__ */ jsx6(Plus, {}),
    /* @__PURE__ */ jsx6("span", { className: "app-chip__label", children: label }),
    value != null && /* @__PURE__ */ jsxs6(Fragment, { children: [
      " ",
      /* @__PURE__ */ jsx6("span", { className: "app-chip__value", children: value })
    ] })
  ] });
  const removeName = removeLabel ?? (typeof label === "string" ? `Remove ${label} filter` : "Remove filter");
  return /* @__PURE__ */ jsxs6("span", { className: join("app-chip", active && "app-chip--active", add && "app-chip--add", className), children: [
    onClick ? /* @__PURE__ */ jsx6("button", { type: "button", className: "app-chip__body", onClick, ...rest, children: content }) : /* @__PURE__ */ jsx6("span", { className: "app-chip__body", children: content }),
    onRemove && /* @__PURE__ */ jsx6("button", { type: "button", className: "app-chip__remove", "aria-label": removeName, onClick: onRemove, children: /* @__PURE__ */ jsx6("svg", { viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx6("path", { d: "M3 3l6 6M9 3L3 9" }) }) })
  ] });
}
function Plus() {
  return /* @__PURE__ */ jsx6("svg", { className: "app-chip__plus", viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx6("path", { d: "M6 2.5v7M2.5 6h7" }) });
}

// src/react/Modal.tsx
import { useEffect, useId as useId2, useRef as useRef2, useState as useState2 } from "react";
import { createPortal } from "react-dom";
import { jsx as jsx7, jsxs as jsxs7 } from "react/jsx-runtime";
function Modal(props) {
  if (!props.isOpen || typeof document === "undefined") return null;
  return /* @__PURE__ */ jsx7(OpenModal, { ...props });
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
  const overlayRef = useRef2(null);
  const panelRef = useRef2(null);
  const pressStartedOutside = useRef2(false);
  const [returnFocusTo] = useState2(() => document.activeElement);
  const latest = useRef2({ onClose, closeDisabled });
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
  const isOutsidePanel = (event) => {
    const target = event.target;
    return Boolean(overlayRef.current?.contains(target) && !panelRef.current?.contains(target));
  };
  const close = (reason) => {
    if (!closeDisabled) onClose(reason);
  };
  const showHeader = title != null || showCloseButton && !closeDisabled;
  return createPortal(
    /* @__PURE__ */ jsxs7(
      "div",
      {
        ref: overlayRef,
        className: join("app-modal", overlayClassName),
        onMouseDown: (event) => {
          pressStartedOutside.current = isOutsidePanel(event);
        },
        onClick: (event) => {
          if (pressStartedOutside.current && isOutsidePanel(event)) close("backdrop");
          pressStartedOutside.current = false;
        },
        children: [
          /* @__PURE__ */ jsx7("div", { className: join("app-modal__backdrop", backdropClassName), "aria-hidden": true }),
          /* @__PURE__ */ jsx7("div", { className: join("app-modal__frame", placement === "top" && "app-modal__frame--top"), children: /* @__PURE__ */ jsx7(
            "div",
            {
              ref: panelRef,
              role: "dialog",
              "aria-modal": "true",
              "aria-labelledby": title != null ? titleId : void 0,
              "aria-label": title == null ? ariaLabel : void 0,
              tabIndex: -1,
              className: join("app-modal__panel", `app-modal__panel--${size}`, panelClassName),
              children: /* @__PURE__ */ jsxs7("div", { className: join("app-modal__content", contentClassName), children: [
                showHeader && /* @__PURE__ */ jsxs7("div", { className: "app-modal__header", children: [
                  title != null && /* @__PURE__ */ jsx7("h2", { id: titleId, className: join("app-modal__title", titleClassName), children: title }),
                  showCloseButton && /* @__PURE__ */ jsx7(
                    "button",
                    {
                      type: "button",
                      className: "app-modal__close",
                      onClick: () => close("close-button"),
                      "aria-label": "Close",
                      disabled: closeDisabled,
                      children: /* @__PURE__ */ jsx7(CloseIcon, {})
                    }
                  )
                ] }),
                children,
                footer != null && /* @__PURE__ */ jsx7("div", { className: "app-modal__footer", children: footer })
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
  return /* @__PURE__ */ jsx7("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ jsx7("path", { d: "M5 5l10 10M15 5L5 15", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round" }) });
}

// src/react/PageError.tsx
import { jsx as jsx8, jsxs as jsxs8 } from "react/jsx-runtime";
function PageError({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  titleAs: Title = "p",
  className
}) {
  return /* @__PURE__ */ jsxs8("div", { role: "alert", className: join("app-panel-message", className), children: [
    /* @__PURE__ */ jsx8(Title, { className: "app-panel-message__title", children: title }),
    /* @__PURE__ */ jsx8("p", { className: "app-panel-message__description", children: message }),
    onRetry && /* @__PURE__ */ jsx8("div", { className: "app-panel-message__actions", children: /* @__PURE__ */ jsx8(Button, { variant: "secondary", onClick: onRetry, children: retryLabel }) })
  ] });
}

// src/react/Pill.tsx
import { jsx as jsx9, jsxs as jsxs9 } from "react/jsx-runtime";
function Pill({ tone = "neutral", variant = "tint", icon, onRemove, removeLabel = "Remove", className, children, ...rest }) {
  return /* @__PURE__ */ jsxs9(
    "span",
    {
      className: join(
        "app-pill",
        toneClassName(tone),
        variant === "solid" && "app-pill--solid",
        icon != null && "app-pill--with-icon",
        onRemove && "app-pill--removable",
        className
      ),
      ...rest,
      children: [
        icon != null && /* @__PURE__ */ jsx9("span", { className: "app-pill__icon", "aria-hidden": "true", children: icon }),
        children,
        onRemove && /* @__PURE__ */ jsx9("button", { type: "button", className: "app-pill__remove", "aria-label": removeLabel, onClick: onRemove, children: /* @__PURE__ */ jsx9("svg", { viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx9("path", { d: "M3 3l6 6M9 3L3 9" }) }) })
      ]
    }
  );
}

// src/react/series.ts
var SERIES_COLOR_COUNT = 8;
var SCATTER_SERIES_COUNT = 3;
var SERIES_OTHER_COLOR = "rgb(var(--app-series-other))";
function seriesColor(index) {
  if (!Number.isInteger(index) || index < 0 || index >= SERIES_COLOR_COUNT) return SERIES_OTHER_COLOR;
  return `rgb(var(--app-series-${index + 1}))`;
}
function foldSeries(items, { max, value, other }) {
  if (items.length <= max) return [...items];
  const keep = Math.max(0, max - 1);
  const byValue = items.map((item, index) => ({ item, index })).sort((a, b) => value(b.item) - value(a.item) || a.index - b.index);
  const kept = new Set(byValue.slice(0, keep).map((entry) => entry.index));
  return [...items.filter((_, index) => kept.has(index)), other(items.filter((_, index) => !kept.has(index)))];
}

// src/react/SectionMessage.tsx
import { jsx as jsx10 } from "react/jsx-runtime";
function SectionMessage({ message, variant = "loading", align = "center", className }) {
  return /* @__PURE__ */ jsx10(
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
import { useRef as useRef3 } from "react";
import { jsx as jsx11 } from "react/jsx-runtime";
function SegmentedControl({
  label,
  options,
  value,
  onChange,
  size = "md",
  className
}) {
  const refs = useRef3([]);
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
  return /* @__PURE__ */ jsx11("div", { role: "radiogroup", "aria-label": label, className: join("app-segmented", size === "sm" && "app-segmented--sm", className), children: options.map((option, index) => {
    const checked = option.value === value;
    return /* @__PURE__ */ jsx11(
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
import { jsx as jsx12, jsxs as jsxs10 } from "react/jsx-runtime";
function SidePanel({
  title,
  titleAs: Title = "h2",
  eyebrow,
  onClose,
  closeLabel = "Close",
  actions,
  footer,
  variant = "docked",
  className,
  children,
  ...rest
}) {
  const titleId = useId3();
  return /* @__PURE__ */ jsxs10("aside", { "aria-labelledby": titleId, className: join("app-side-panel", variant === "inline" && "app-side-panel--inline", className), ...rest, children: [
    /* @__PURE__ */ jsxs10("div", { className: "app-side-panel__header", children: [
      /* @__PURE__ */ jsxs10("div", { className: "app-side-panel__heading", children: [
        eyebrow != null && /* @__PURE__ */ jsx12("div", { className: "app-side-panel__eyebrow", children: eyebrow }),
        /* @__PURE__ */ jsx12(Title, { id: titleId, className: "app-side-panel__title", children: title })
      ] }),
      actions != null && /* @__PURE__ */ jsx12("div", { className: "app-side-panel__actions", children: actions }),
      onClose && /* @__PURE__ */ jsx12("button", { type: "button", className: "app-side-panel__close", "aria-label": closeLabel, onClick: onClose, children: /* @__PURE__ */ jsx12("svg", { viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx12("path", { d: "M5 5l10 10M15 5L5 15" }) }) })
    ] }),
    /* @__PURE__ */ jsx12("div", { className: "app-side-panel__body", children }),
    footer != null && /* @__PURE__ */ jsx12("div", { className: "app-side-panel__footer", children: footer })
  ] });
}

// src/react/Sidebar.tsx
import {
  useCallback as useCallback2,
  useId as useId4,
  useLayoutEffect as useLayoutEffect2,
  useRef as useRef4,
  useState as useState3
} from "react";
import { Fragment as Fragment2, jsx as jsx13, jsxs as jsxs11 } from "react/jsx-runtime";
function Sidebar({
  sections,
  label,
  header,
  beforeNav,
  footer,
  renderLink = (props) => /* @__PURE__ */ jsx13(PlainLink2, { ...props }),
  onNavigate,
  className
}) {
  const baseId = useId4();
  const [toggled, setToggled] = useState3({});
  const { navRef, fadeTop, fadeBottom } = useScrollFades();
  const renderItem = (item, path, sub) => {
    const key = `${path}/${item.key ?? item.label}`;
    const icon = item.icon != null && /* @__PURE__ */ jsx13("span", { className: "app-sidebar__icon", "aria-hidden": "true", children: item.icon });
    const text = /* @__PURE__ */ jsxs11(Fragment2, { children: [
      /* @__PURE__ */ jsx13("span", { className: "app-sidebar__text", children: item.label }),
      item.count != null && /* @__PURE__ */ jsxs11(Fragment2, { children: [
        " ",
        /* @__PURE__ */ jsx13("span", { className: "app-sidebar__count", children: item.count })
      ] }),
      item.badge != null && /* @__PURE__ */ jsxs11(Fragment2, { children: [
        " ",
        item.badge
      ] })
    ] });
    if (item.children && item.children.length > 0) {
      const childActive = item.children.some(isActiveDeep);
      const open = toggled[key] ?? childActive;
      const groupId = `${baseId}-group-${key.replace(/[^\w-]/g, "_")}`;
      return /* @__PURE__ */ jsxs11("li", { children: [
        /* @__PURE__ */ jsxs11(
          "button",
          {
            type: "button",
            "aria-expanded": open,
            "aria-controls": groupId,
            className: join("app-sidebar__link", childActive && "app-sidebar__link--active", sub && "app-sidebar__link--sub"),
            onClick: () => setToggled((prev) => ({ ...prev, [key]: !open })),
            children: [
              icon,
              text,
              /* @__PURE__ */ jsx13(
                "svg",
                {
                  className: join("app-sidebar__chevron", open && "app-sidebar__chevron--open"),
                  viewBox: "0 0 16 16",
                  fill: "none",
                  stroke: "currentColor",
                  strokeWidth: "1.75",
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  "aria-hidden": "true",
                  children: /* @__PURE__ */ jsx13("path", { d: "M4 6l4 4 4-4" })
                }
              )
            ]
          }
        ),
        open && /* @__PURE__ */ jsx13("ul", { id: groupId, className: "app-sidebar__children", children: item.children.map((child) => renderItem(child, key, true)) })
      ] }, key);
    }
    const className2 = join("app-sidebar__link", item.active && "app-sidebar__link--active", sub && "app-sidebar__link--sub");
    if (item.href != null) {
      const current = item.active ? "page" : void 0;
      return /* @__PURE__ */ jsx13("li", { children: item.external ? /* @__PURE__ */ jsxs11(
        "a",
        {
          href: item.href,
          target: "_blank",
          rel: "noopener noreferrer",
          className: className2,
          "aria-current": current,
          onClick: onNavigate,
          children: [
            icon,
            text
          ]
        }
      ) : renderLink({
        href: item.href,
        className: className2,
        "aria-current": current,
        onClick: onNavigate,
        children: /* @__PURE__ */ jsxs11(Fragment2, { children: [
          icon,
          text
        ] })
      }) }, key);
    }
    if (item.onClick) {
      const onClick = item.onClick;
      return /* @__PURE__ */ jsx13("li", { children: /* @__PURE__ */ jsxs11(
        "button",
        {
          type: "button",
          className: className2,
          "aria-expanded": item.expanded,
          "aria-controls": item.controls,
          onClick: () => {
            onClick();
            onNavigate?.();
          },
          children: [
            icon,
            text
          ]
        }
      ) }, key);
    }
    return null;
  };
  return /* @__PURE__ */ jsxs11("aside", { className: join("app-sidebar", className), children: [
    header != null && /* @__PURE__ */ jsx13("div", { className: "app-sidebar__header", children: header }),
    /* @__PURE__ */ jsxs11("div", { className: "app-sidebar__nav-wrap", children: [
      /* @__PURE__ */ jsx13("div", { className: join("app-sidebar__fade app-sidebar__fade--top", fadeTop && "app-sidebar__fade--visible"), "aria-hidden": "true" }),
      /* @__PURE__ */ jsxs11("nav", { ref: navRef, className: "app-sidebar__nav", "aria-label": label, children: [
        beforeNav,
        sections.map((section, index) => {
          const titleId = `${baseId}-section-${index}`;
          return /* @__PURE__ */ jsxs11("div", { className: "app-sidebar__section", children: [
            section.title && /* @__PURE__ */ jsx13("div", { id: titleId, className: "app-sidebar__section-title", children: section.title }),
            /* @__PURE__ */ jsx13("ul", { className: "app-sidebar__list", "aria-labelledby": section.title ? titleId : void 0, children: section.items.map((item) => renderItem(item, String(index), false)) })
          ] }, section.title ?? index);
        })
      ] }),
      /* @__PURE__ */ jsx13("div", { className: join("app-sidebar__fade app-sidebar__fade--bottom", fadeBottom && "app-sidebar__fade--visible"), "aria-hidden": "true" })
    ] }),
    footer != null && /* @__PURE__ */ jsx13("div", { className: "app-sidebar__footer", children: footer })
  ] });
}
function PlainLink2({ href, children, ...rest }) {
  return /* @__PURE__ */ jsx13("a", { href, ...rest, children });
}
function isActiveDeep(item) {
  return Boolean(item.active || item.children?.some(isActiveDeep));
}
function useScrollFades() {
  const navRef = useRef4(null);
  const [fadeTop, setFadeTop] = useState3(false);
  const [fadeBottom, setFadeBottom] = useState3(false);
  const update = useCallback2(() => {
    const el = navRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    setFadeTop(scrollTop > 1);
    setFadeBottom(scrollTop + clientHeight < scrollHeight - 1);
  }, []);
  useLayoutEffect2(() => {
    const el = navRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [update]);
  useLayoutEffect2(update);
  return { navRef, fadeTop, fadeBottom };
}

// src/react/Steps.tsx
import { jsx as jsx14, jsxs as jsxs12 } from "react/jsx-runtime";
function Steps({
  steps,
  current,
  orientation = "horizontal",
  className,
  "aria-label": ariaLabel = "Progress",
  ...rest
}) {
  return /* @__PURE__ */ jsx14(
    "ol",
    {
      "aria-label": ariaLabel,
      className: join("app-steps", orientation === "vertical" && "app-steps--vertical", className),
      ...rest,
      children: steps.map((label, index) => {
        const state = index < current ? "done" : index === current ? "current" : "upcoming";
        return (
          // Steps are positional and never reorder, so the index is a stable key.
          /* @__PURE__ */ jsxs12("li", { className: `app-steps__step app-steps__step--${state}`, "aria-current": state === "current" ? "step" : void 0, children: [
            /* @__PURE__ */ jsx14("span", { className: "app-steps__marker", "aria-hidden": "true", children: state === "done" ? /* @__PURE__ */ jsx14(Check, {}) : index + 1 }),
            /* @__PURE__ */ jsxs12("span", { className: "app-steps__text", children: [
              /* @__PURE__ */ jsx14("span", { className: "app-steps__state", children: stateLabel(state, index) }),
              /* @__PURE__ */ jsx14("span", { className: "app-steps__label", children: label })
            ] })
          ] }, index)
        );
      })
    }
  );
}
function stateLabel(state, index) {
  if (state === "done") return "Done";
  if (state === "current") return "Current step";
  return `Step ${index + 1}`;
}
function Check() {
  return /* @__PURE__ */ jsx14("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ jsx14("path", { d: "M5 13l4 4L19 7" }) });
}

// src/react/Tabs.tsx
import { useId as useId5, useRef as useRef5 } from "react";
import { Fragment as Fragment3, jsx as jsx15, jsxs as jsxs13 } from "react/jsx-runtime";
function Tabs({
  tabs,
  value,
  onChange,
  label,
  children,
  className,
  panelClassName
}) {
  const baseId = useId5();
  const listRef = useRef5(null);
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
  return /* @__PURE__ */ jsxs13("div", { className: join("app-tabs", className), children: [
    /* @__PURE__ */ jsx15("div", { ref: listRef, role: "tablist", "aria-label": label, className: "app-tabs__list", onKeyDown, children: tabs.map((t) => {
      const selected = t.value === value;
      return /* @__PURE__ */ jsxs13(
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
            t.count != null && /* @__PURE__ */ jsxs13(Fragment3, { children: [
              " ",
              /* @__PURE__ */ jsx15("span", { className: "app-tabs__count", children: t.count })
            ] }),
            t.badge != null && /* @__PURE__ */ jsxs13(Fragment3, { children: [
              " ",
              t.badge
            ] })
          ]
        },
        t.value
      );
    }) }),
    hasPanel && /* @__PURE__ */ jsx15(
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
  Breadcrumbs,
  Button,
  DataTable,
  EmptyState,
  FilterChip,
  Modal,
  PageError,
  Pill,
  SCATTER_SERIES_COUNT,
  SERIES_COLOR_COUNT,
  SERIES_OTHER_COLOR,
  SectionMessage,
  SegmentedControl,
  SidePanel,
  Sidebar,
  Steps,
  TONES,
  Tabs,
  buttonClassName,
  foldSeries,
  seriesColor,
  toneClassName
};
