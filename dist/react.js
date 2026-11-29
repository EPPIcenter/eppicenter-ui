// src/react/Button.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var BUTTON_VARIANTS = ["primary", "secondary", "ghost", "danger"];
function buttonClassName(variant = "primary", options) {
  return [
    "app-button",
    `app-button--${variant}`,
    options?.loading ? "app-button--loading" : "",
    options?.className
  ].filter(Boolean).join(" ");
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
export {
  BUTTON_VARIANTS,
  Button,
  buttonClassName
};
