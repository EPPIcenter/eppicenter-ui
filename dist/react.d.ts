import * as react_jsx_runtime from 'react/jsx-runtime';
import { HTMLAttributes, ReactNode, ButtonHTMLAttributes, Key, MouseEventHandler, OlHTMLAttributes } from 'react';

/** The element for a component's title (EmptyState, PageError, Banner, SidePanel): a heading that fits the page's outline, or a paragraph. */
type PanelTitleElement = "p" | "h2" | "h3" | "h4";

/**
 * The colour roles a component can take. Statuses mean something: success, danger, warning, info.
 * neutral is for plain labels. The categories sort things without judging them (entity types, groups);
 * use them in order so that six labels never share a hue.
 */
declare const TONES: readonly ["success", "danger", "warning", "info", "neutral", "category-1", "category-2", "category-3", "category-4", "category-5", "category-6"];
type Tone = (typeof TONES)[number];
/** The class that gives an element a tone's --app-tone-* variables (see components/tone.css). */
declare function toneClassName(tone: Tone): string;

interface BannerProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    /** Defaults to info. */
    tone?: Tone;
    /** What state something is in, in a few words. Names the banner for screen readers. */
    title: ReactNode;
    /** The heading element for the title. Defaults to h2. */
    titleAs?: PanelTitleElement;
    /** Shown in a circle before the text, hidden from screen readers. */
    icon?: ReactNode;
    /** Buttons for what to do next, shown at the end (they wrap below the text when space runs out). */
    actions?: ReactNode;
    /** Why, and what happens next. */
    children?: ReactNode;
}
/**
 * A prominent message at the top of a page or section: the state something is in, why, and what to do.
 * Use SectionMessage for a quiet status line instead.
 */
declare function Banner({ tone, title, titleAs: Title, icon, actions, className, children, ...rest }: BannerProps): react_jsx_runtime.JSX.Element;

interface BreadcrumbItem {
    label: ReactNode;
    /** Where the crumb leads. The last item is the current page and is never a link. */
    href?: string;
}
/** What renderLink receives; spread everything but href onto the app's link component. */
interface BreadcrumbLinkProps {
    href: string;
    className: string;
    children: ReactNode;
}
interface BreadcrumbsProps {
    /** From the top of the hierarchy down to the current page. */
    items: ReadonlyArray<BreadcrumbItem>;
    /** Accessible name of the navigation. Defaults to "Breadcrumb". */
    label?: string;
    /** Draws a link with the app's own link component. Defaults to a plain <a>. */
    renderLink?: (props: BreadcrumbLinkProps) => ReactNode;
    className?: string;
}
/**
 * Where the current page sits: a bar of links up the hierarchy, ending in the current page.
 * Like Sidebar, it knows nothing about routing; pass renderLink to use the app's link component.
 */
declare function Breadcrumbs({ items, label, renderLink, className, }: BreadcrumbsProps): react_jsx_runtime.JSX.Element;

declare const BUTTON_VARIANTS: readonly ["primary", "secondary", "ghost", "danger", "danger-secondary", "link"];
/**
 * primary: the main action on a page or dialog. secondary: other actions.
 * ghost: low-emphasis actions in toolbars and rows. danger: actions that delete or cannot be undone.
 * danger-secondary: a destructive action that is not the main one, such as Remove in a table row.
 * link: an action that reads as text, such as a name that opens its page.
 */
type ButtonVariant = (typeof BUTTON_VARIANTS)[number];
/** md: the default. sm: compact, for tables, toolbars and dense panels. */
type ButtonSize = "md" | "sm";
/** The classes of a button, for elements that should look like one, such as a router link. */
declare function buttonClassName(variant?: ButtonVariant, options?: {
    size?: ButtonSize;
    loading?: boolean;
    className?: string;
}): string;
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    /** Defaults to md. */
    size?: ButtonSize;
    /** Shows a spinner and disables the button while an action runs. */
    loading?: boolean;
    children: ReactNode;
}
declare function Button({ variant, size, loading, disabled, className, type, children, ...rest }: ButtonProps): react_jsx_runtime.JSX.Element;

type SortDirection = "ascending" | "descending";
interface DataTableColumn<T> {
    /** Identifies the column, and names the row field shown when there is no cell renderer. */
    key: string;
    label: ReactNode;
    /** Draws the cell. Without it the cell shows String(row[key]), and nothing for null or undefined. */
    cell?: (row: T) => ReactNode;
    /** Makes the header a button that reports clicks to sort.onChange. */
    sortable?: boolean;
    /** end right-aligns the column, for numbers. */
    align?: "start" | "end";
    /** Lets long text wrap; cells stay on one line otherwise. */
    wrap?: boolean;
    className?: string;
}
interface DataTableSort {
    column: string | null;
    direction: SortDirection;
    onChange: (column: string, direction: SortDirection) => void;
}
interface DataTableProps<T> {
    columns: ReadonlyArray<DataTableColumn<T>>;
    rows: ReadonlyArray<T>;
    getRowKey: (row: T) => Key;
    /** Accessible name of the table, such as "Model runs". */
    label: string;
    /** normal (default) or compact, for dense panels and cards. */
    density?: "normal" | "compact";
    /** The table shows this sort and reports header clicks; pass rows already in that order. */
    sort?: DataTableSort;
    /** Makes rows open on click, Enter or Space, and reachable with the arrow keys. */
    onRowClick?: (row: T) => void;
    /** Shown across all columns when there are no rows. */
    empty?: ReactNode;
    /** The row whose details are open elsewhere, such as in a SidePanel: marked with aria-current and an accent bar. */
    selectedRowKey?: Key;
    /** Tints a row with a tone's background, such as danger for a failing control. Return undefined for no tint. */
    getRowTone?: (row: T) => Tone | undefined;
    /** Extra classes for a row. */
    getRowClassName?: (row: T) => string | undefined;
    /** Accessible name for a row, when its cells alone do not name it well. */
    getRowAriaLabel?: (row: T) => string | undefined;
    className?: string;
}
/**
 * A table of rows. It draws and labels what it is given and leaves data work to the app: rows arrive
 * already sorted, filtered and paged, and sorting is reported through sort.onChange.
 */
declare function DataTable<T>({ columns, rows, getRowKey, label, density, sort, onRowClick, empty, selectedRowKey, getRowTone, getRowClassName, getRowAriaLabel, className, }: DataTableProps<T>): react_jsx_runtime.JSX.Element;

interface EmptyStateProps {
    title: ReactNode;
    description?: ReactNode;
    /** Usually a Button or a link styled with buttonClassName(). */
    action?: ReactNode;
    /** The title's element: p (default), or h2 to h4 when the empty state stands in for a section with a heading. */
    titleAs?: PanelTitleElement;
    className?: string;
}
/** Stands in for a list or page that has nothing to show yet. */
declare function EmptyState({ title, description, action, titleAs: Title, className }: EmptyStateProps): react_jsx_runtime.JSX.Element;

interface FilterChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "children"> {
    /** The filter's name, such as Tags or Tool. */
    label: ReactNode;
    /** What the filter is set to, such as northmere or Any tool. */
    value?: ReactNode;
    /** The filter is in effect: drawn in the accent tint. */
    active?: boolean;
    /** Adds a remove button after the chip. */
    onRemove?: () => void;
    /** The remove button's accessible name. Defaults to "Remove <label> filter" when label is text. */
    removeLabel?: string;
    /** Draws the chip that adds a filter: a dashed outline and a plus sign. */
    add?: boolean;
}
/**
 * One filter in a filter bar. Its body is a button when given onClick (to open the app's own picker,
 * with aria-haspopup and aria-expanded passed through), and plain text otherwise.
 */
declare function FilterChip({ label, value, active, onRemove, removeLabel, add, className, onClick, ...rest }: FilterChipProps): react_jsx_runtime.JSX.Element;

type ModalSize = "sm" | "md" | "lg" | "xl";
/** How the dialog was asked to close. */
type ModalCloseReason = "escape" | "backdrop" | "close-button";
interface ModalProps {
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
declare function Modal(props: ModalProps): react_jsx_runtime.JSX.Element | null;

interface PageErrorProps {
    title?: ReactNode;
    message: ReactNode;
    /** When given, shows a button that calls it. */
    onRetry?: () => void;
    retryLabel?: string;
    /** The title's element: p (default), or h2 to h4 when the error stands in for a page or section with a heading. */
    titleAs?: PanelTitleElement;
    className?: string;
}
/** Stands in for a page or panel that failed to load. Announced as an alert. */
declare function PageError({ title, message, onRetry, retryLabel, titleAs: Title, className, }: PageErrorProps): react_jsx_runtime.JSX.Element;

interface PillProps extends HTMLAttributes<HTMLSpanElement> {
    /** Defaults to neutral. */
    tone?: Tone;
    /**
     * tint (the default) puts the tone's text on a pale wash of its colour. solid fills the pill with the
     * tone's text colour and writes in the card colour, for a state that must stand out, such as Archived
     * or Exhausted at the top of a record. Both pairs meet WCAG AA in every theme.
     */
    variant?: "tint" | "solid";
    /** Shown before the label, at 12 px; hidden from screen readers, so the label must say everything. */
    icon?: ReactNode;
    /** Adds a remove button after the label, for a tag the user can take off. */
    onRemove?: () => void;
    /** Accessible name of the remove button; name the thing removed, such as "Remove tag northmere". Defaults to "Remove". */
    removeLabel?: string;
    children: ReactNode;
}
/** A small rounded label for a status (Pass, Held, Fail) or a category (Specimen, Study). */
declare function Pill({ tone, variant, icon, onRemove, removeLabel, className, children, ...rest }: PillProps): react_jsx_runtime.JSX.Element;

/**
 * Colours for chart series: things a chart tells apart without ranking them, such as one slice per
 * specimen type. Eight colours in a fixed order, checked in every theme for colour-blind readers by
 * test/series.test.mjs. Anything past them goes into one grey "Other"; a ninth colour is never made up.
 */
/** How many series colours there are. */
declare const SERIES_COLOR_COUNT = 8;
/** How many series a scatter plot can colour: every pair is side by side there, and only the first three stay apart. */
declare const SCATTER_SERIES_COUNT = 3;
/** The colour of the series that gathers everything past the last series colour. */
declare const SERIES_OTHER_COLOR = "rgb(var(--app-series-other))";
/**
 * The colour of the series at `index` (0-based), as rgb(var(--app-series-N)). Pass a stable index, such
 * as the thing's place in its reference list, not its rank by size, so that sorting or filtering a chart
 * does not repaint what is left. Past the last colour it returns SERIES_OTHER_COLOR.
 */
declare function seriesColor(index: number): string;
interface FoldSeriesOptions<T> {
    /** The most entries to return, the "Other" entry included. */
    max: number;
    /** The size that decides which entries stay. */
    value: (item: T) => number;
    /** Builds the "Other" entry from the entries that did not fit. */
    other: (rest: T[]) => T;
}
/**
 * Keeps the largest entries and gathers the rest into one "Other" entry, so a chart never shows more
 * series than it has colours for. Kept entries stay in their original order and "Other" comes last.
 * Returns the items unchanged when they already fit.
 */
declare function foldSeries<T>(items: readonly T[], { max, value, other }: FoldSeriesOptions<T>): T[];

interface SectionMessageProps {
    message: ReactNode;
    /** loading is announced politely; error is announced at once and drawn in the danger colour. */
    variant?: "loading" | "error";
    /** center (default): a padded, centred block. start: no padding, left-aligned, for a line inside a dense section. */
    align?: "center" | "start";
    className?: string;
}
/** A short status line inside a section or tab, such as "Loading timeline…". */
declare function SectionMessage({ message, variant, align, className }: SectionMessageProps): react_jsx_runtime.JSX.Element;

interface SegmentedOption<V extends string> {
    value: V;
    label: ReactNode;
    disabled?: boolean;
}
interface SegmentedControlProps<V extends string> {
    /** Names the group for screen readers, for example "Search for". */
    label: string;
    options: readonly SegmentedOption<V>[];
    value: V;
    onChange: (value: V) => void;
    /** Defaults to md. sm is compact, for toolbars. */
    size?: "md" | "sm";
    className?: string;
}
/**
 * A small set of mutually exclusive choices shown side by side, such as Upload or Adopt.
 * It is a radio group: Tab reaches the chosen option, and the arrow keys, Home and End move the choice.
 */
declare function SegmentedControl<V extends string>({ label, options, value, onChange, size, className, }: SegmentedControlProps<V>): react_jsx_runtime.JSX.Element;

interface SidePanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    /** What the panel shows, such as a Model run's id. Names the panel for screen readers. */
    title: ReactNode;
    /** The heading element for the title. Defaults to h2. */
    titleAs?: PanelTitleElement;
    /** A small uppercase label above the title, such as "Model run". */
    eyebrow?: ReactNode;
    /** Adds a close button in the header. */
    onClose?: () => void;
    /** The close button's accessible name. Defaults to "Close". */
    closeLabel?: string;
    /** Controls in the header, before the close button, such as a segmented control. */
    actions?: ReactNode;
    /** Pinned below the scrolling body, for the panel's actions. */
    footer?: ReactNode;
    /**
     * docked (default): a full-height column at the edge of a layout, with a left border and a shadow.
     * inline: a card inside the page flow, bordered all round, as wide as its grid cell.
     */
    variant?: "docked" | "inline";
    children?: ReactNode;
}
/**
 * A panel beside a list that shows one item more closely without leaving the list. It is not a dialog:
 * the page behind stays usable, and the app decides where it sits (give it a height and position).
 */
declare function SidePanel({ title, titleAs: Title, eyebrow, onClose, closeLabel, actions, footer, variant, className, children, ...rest }: SidePanelProps): react_jsx_runtime.JSX.Element;

interface SidebarItem {
    label: string;
    /** Distinguishes items with the same label; defaults to the label. */
    key?: string;
    /** 16 px icon before the label, hidden from screen readers. */
    icon?: ReactNode;
    /** A link. Drawn with renderLink unless external. */
    href?: string;
    /** Opens href in a new tab with a plain <a>, bypassing renderLink. */
    external?: boolean;
    /** An action instead of a link, such as "Start tutorial". */
    onClick?: () => void;
    /** The app decides which item matches the current page. */
    active?: boolean;
    /** A number in a small badge after the label, such as items waiting. */
    count?: number;
    /** Anything else after the label, such as a Pill. */
    badge?: ReactNode;
    /** For an action that opens a panel, drawer or menu: whether it is open (aria-expanded). */
    expanded?: boolean;
    /** For an action that opens something: the id of what it opens (aria-controls). */
    controls?: string;
    /** Makes the item a group that opens and closes. A group with an active child starts open. */
    children?: ReadonlyArray<SidebarItem>;
}
interface SidebarSection {
    title?: string;
    items: ReadonlyArray<SidebarItem>;
}
/** What renderLink receives; spread everything but href onto the app's link component. */
interface SidebarLinkProps {
    href: string;
    className: string;
    "aria-current"?: "page";
    onClick?: MouseEventHandler<HTMLAnchorElement>;
    children: ReactNode;
}
interface SidebarProps {
    sections: ReadonlyArray<SidebarSection>;
    /** Accessible name of the navigation, such as "Main". */
    label: string;
    /** Top of the sidebar, usually the app's logo link (and a close button for a mobile drawer). */
    header?: ReactNode;
    /** Between the header and the sections, such as a search button. */
    beforeNav?: ReactNode;
    /** Bottom of the sidebar, such as the signed-in user or the EPPIcenter logo. */
    footer?: ReactNode;
    /** Draws internal links, so an app can use its router's Link. Defaults to a plain <a>. */
    renderLink?: (props: SidebarLinkProps) => ReactNode;
    /** Called after any link or action is used, for example to close a mobile drawer. */
    onNavigate?: () => void;
    className?: string;
}
/**
 * The app's side navigation: a header, titled sections of links, actions and groups, and a footer.
 * It knows nothing about routing; the app marks which item is active and may supply its own link component.
 * Size and position it from the app's layout; it fills the height it is given and scrolls its sections.
 */
declare function Sidebar({ sections, label, header, beforeNav, footer, renderLink, onNavigate, className, }: SidebarProps): react_jsx_runtime.JSX.Element;

interface StepsProps extends Omit<OlHTMLAttributes<HTMLOListElement>, "children"> {
    /** The name of each step, in order. */
    steps: readonly ReactNode[];
    /** Index of the current step. Steps before it are done. Pass steps.length when every step is done. */
    current: number;
    /** horizontal (default) puts steps in a row; vertical stacks them, for narrow spaces or long names. */
    orientation?: "horizontal" | "vertical";
}
/**
 * Where a multi-step task stands: done steps, the current one, and those to come.
 * Each step says its state in words, so it never depends on colour.
 */
declare function Steps({ steps, current, orientation, className, "aria-label": ariaLabel, ...rest }: StepsProps): react_jsx_runtime.JSX.Element;

interface TabItem<T extends string = string> {
    value: T;
    label: ReactNode;
    /** A number shown in a small neutral badge after the label, such as the items in that section. */
    count?: number;
    /** Anything else shown after the label, such as a Pill with the section's status. */
    badge?: ReactNode;
    disabled?: boolean;
}
interface TabsProps<T extends string = string> {
    tabs: ReadonlyArray<TabItem<T>>;
    value: T;
    onChange: (value: T) => void;
    /** Accessible name of the tab list, such as "Study sections". */
    label: string;
    /** The selected tab's content. When given, it renders in a tab panel linked to the tab; omit it to render the panel yourself. */
    children?: ReactNode;
    className?: string;
    panelClassName?: string;
}
/**
 * Underline tabs. Only the selected tab is in the Tab order; the arrow keys, Home and End move between
 * tabs and select them, skipping disabled ones. The selected tab is drawn in the accent colour.
 */
declare function Tabs<T extends string>({ tabs, value, onChange, label, children, className, panelClassName, }: TabsProps<T>): react_jsx_runtime.JSX.Element;

export { BUTTON_VARIANTS, Banner, type BannerProps, type BreadcrumbItem, type BreadcrumbLinkProps, Breadcrumbs, type BreadcrumbsProps, Button, type ButtonProps, type ButtonSize, type ButtonVariant, DataTable, type DataTableColumn, type DataTableProps, type DataTableSort, EmptyState, type EmptyStateProps, FilterChip, type FilterChipProps, type FoldSeriesOptions, Modal, type ModalCloseReason, type ModalProps, type ModalSize, PageError, type PageErrorProps, type PanelTitleElement, Pill, type PillProps, SCATTER_SERIES_COUNT, SERIES_COLOR_COUNT, SERIES_OTHER_COLOR, SectionMessage, type SectionMessageProps, SegmentedControl, type SegmentedControlProps, type SegmentedOption, SidePanel, type SidePanelProps, Sidebar, type SidebarItem, type SidebarLinkProps, type SidebarProps, type SidebarSection, type SortDirection, Steps, type StepsProps, TONES, type TabItem, Tabs, type TabsProps, type Tone, buttonClassName, foldSeries, seriesColor, toneClassName };
