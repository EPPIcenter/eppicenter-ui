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

interface EmptyStateProps {
    title: ReactNode;
    description?: ReactNode;
    /** Usually a Button or a link styled with buttonClassName(). */
    action?: ReactNode;
    className?: string;
}
/** Stands in for a list or page that has nothing to show yet. */
declare function EmptyState({ title, description, action, className }: EmptyStateProps): react_jsx_runtime.JSX.Element;

type ModalSize = "sm" | "md" | "lg" | "xl";
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    /** Shown in the header and used as the dialog's accessible name. Omit when the body supplies its own heading, and pass ariaLabel instead. */
    title?: ReactNode;
    /** Accessible name when there is no title. */
    ariaLabel?: string;
    /** Right-aligned row under the body, usually the dialog's buttons. */
    footer?: ReactNode;
    /** Maximum width: sm 32rem, md 42rem (default), lg 56rem, xl 72rem. */
    size?: ModalSize;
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
declare function Modal(props: ModalProps): react_jsx_runtime.JSX.Element | null;

interface PageErrorProps {
    title?: ReactNode;
    message: ReactNode;
    /** When given, shows a button that calls it. */
    onRetry?: () => void;
    retryLabel?: string;
    className?: string;
}
/** Stands in for a page or panel that failed to load. Announced as an alert. */
declare function PageError({ title, message, onRetry, retryLabel, className, }: PageErrorProps): react_jsx_runtime.JSX.Element;

interface SectionMessageProps {
    message: ReactNode;
    /** loading is announced politely; error is announced at once and drawn in the danger colour. */
    variant?: "loading" | "error";
    className?: string;
}
/** A short status line inside a section or tab, such as "Loading timeline…". */
declare function SectionMessage({ message, variant, className }: SectionMessageProps): react_jsx_runtime.JSX.Element;

export { BUTTON_VARIANTS, Button, type ButtonProps, type ButtonVariant, EmptyState, type EmptyStateProps, Modal, type ModalProps, type ModalSize, PageError, type PageErrorProps, SectionMessage, type SectionMessageProps, buttonClassName };
