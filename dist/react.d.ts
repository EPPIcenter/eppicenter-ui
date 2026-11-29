import * as react_jsx_runtime from 'react/jsx-runtime';
import { ButtonHTMLAttributes, ReactNode } from 'react';

declare const BUTTON_VARIANTS: readonly ["primary", "secondary", "ghost", "danger"];
/**
 * primary: the main action on a page or dialog. secondary: other actions.
 * ghost: low-emphasis actions in toolbars and rows. danger: actions that delete or cannot be undone.
 */
type ButtonVariant = (typeof BUTTON_VARIANTS)[number];
/** The classes of a button, for elements that should look like one, such as a router link. */
declare function buttonClassName(variant?: ButtonVariant, options?: {
    loading?: boolean;
    className?: string;
}): string;
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    /** Shows a spinner and disables the button while an action runs. */
    loading?: boolean;
    children: ReactNode;
}
declare function Button({ variant, loading, disabled, className, type, children, ...rest }: ButtonProps): react_jsx_runtime.JSX.Element;

export { BUTTON_VARIANTS, Button, type ButtonProps, type ButtonVariant, buttonClassName };
