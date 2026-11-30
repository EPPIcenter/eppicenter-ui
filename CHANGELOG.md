# Changelog

## 0.9.0

Fixes from reviewing sampledb3 on a copy of its production data.

- `Pill` takes `variant="solid"`: the tone's text colour as the fill and the card colour as the text, the same AA-checked pair as the tint, swapped. Use it for a state that must stand out, such as Archived or Exhausted at the top of a record.
- `SegmentedControl`: the chosen option takes the accent fill with the on-accent text. The card-on-surface chip it replaces was close to invisible in the light and high-contrast themes.
- `Button`: a disabled primary or danger button shows the surface colour, a border and muted text instead of its fill at half opacity. With the darker accent, the faded fill read as an active button.
- `DataTable`: compact rows are 33 px, down from 39 px, with 6 px above and below the text. When the table is wider than its box, the side with more columns fades out.
- `Steps`: below 640 px a horizontal row shows only the current step's label; the others stay readable to screen readers. Long labels had run under the connecting lines.
- `Breadcrumbs`: a link whose label holds an icon lines up with the other crumbs.

## 0.8.0

- Add eight chart series colours, `--app-series-1` to `--app-series-8`, and a grey `--app-series-other`, in every theme, with Tailwind utilities (`bg-app-series-1`). A new test, `test/series.test.mjs`, checks in every theme that each colour sits in the lightness band for its colour scheme and is not greyish, that neighbours stay apart with full colour vision and for red-weak and green-weak readers (OKLab distance, Machado 2009 simulation), that the first three stay apart in every pair for scatter plots, and that the grey is apart from all eight. The high-contrast theme takes darker steps that reach 3:1 on the card.
- `@eppicenter/ui/react` exports `seriesColor(index)`, `foldSeries` (keep the largest entries and gather the rest into "Other"), `SERIES_COLOR_COUNT`, `SCATTER_SERIES_COUNT` and `SERIES_OTHER_COLOR`.
- README: chart colour rules. The category hues are for labels, not chart marks; `--app-chart-1` to `--app-chart-8` are the scale for ordered values.

## 0.7.0

- Fix: `Tabs` and `Sidebar` ran an item's label, count and badge together in its accessible name ("Other analyses2"). They are now separated by spaces ("Other analyses 2"), which layout ignores.
- `DataTable` takes `selectedRowKey` (aria-current and an accent bar on the row whose details are open elsewhere), `getRowTone` (a tone's background, for example a failing control), `getRowClassName` and `getRowAriaLabel`.

## 0.6.0

- Add `Breadcrumbs`, a bar of links up the hierarchy ending in the current page, router-agnostic through `renderLink` like `Sidebar`.
- `Sidebar` items take `count` and `badge` after the label, and actions take `expanded` and `controls` (aria-expanded, aria-controls) for a panel, drawer or menu they open. README: a page-layout recipe for a sticky sidebar and a shrinkable main area.

## 0.5.1

- `DataTable`: a click anywhere in a sortable header cell sorts, not only on its label; the button inside keeps keyboard access and the sort fires once either way.

## 0.5.0

- `Steps` takes `orientation="vertical"`. `SidePanel` takes `actions` (header controls) and `variant="inline"` (a card in the page flow). A `Button` with `aria-pressed="true"` takes the accent tint. Gaps Commander hit when it moved to `v0.4.0`.
- `Modal` calls `onClose` with the reason it closed: `"escape"`, `"backdrop"` or `"close-button"` (`ModalCloseReason`). Callbacks that take no argument still work. `Pill` takes `onRemove` and `removeLabel` for a removable tag.
- Add `Sidebar`, the side navigation frame from sampledb3 and the mockup: header, optional search slot, titled sections of links, actions, external links and collapsible groups, edge fades when it scrolls, and a footer. It is router-agnostic (`active` per item, optional `renderLink`) and leaves positioning and any mobile drawer to the app.
- Add `DataTable`: columns with optional renderers, end alignment and wrapping; a controlled sort shown with `aria-sort` and header buttons; keyboard-reachable clickable rows that leave inner buttons and links alone; normal and compact density; an empty row. Sorting, filtering, paging and loading stay with the app.

## 0.4.0

- Add `FilterChip` (a filter's label and value, active in the accent tint, with an optional remove button or a picker-opening body), `SegmentedControl` (a radio group of side-by-side choices with arrow-key movement) and `SidePanel` (a non-modal detail panel with a header, scrolling body and pinned footer). `Banner` and `SidePanel` take the same `titleAs` type as `EmptyState` and `PageError`.
- `Button` takes `size="sm"` for tables, toolbars and dense panels, and two variants: `danger-secondary`, a destructive action that is not the main one, and `link`, an action that reads as text. `buttonClassName()` takes `size` too. All three were gaps Commander hit when it moved to `v0.3.0`.
- Add `Banner`, a prominent message with a tone, an optional icon, a title, body text and actions, and `Steps`, a horizontal step marker that names each step's state in words.
- The contrast test also checks body text (`--app-text`) on every tone's background, as a banner draws it.
- Add `Tabs`: underline tabs with an optional count badge or any badge (such as a `Pill`) per tab, the tab and tabpanel roles, and arrow-key, Home and End navigation that skips disabled tabs. The row scrolls sideways when the tabs do not fit.
- `SectionMessage` takes `align="start"` for an unpadded, left-aligned line inside a dense section. `EmptyState` and `PageError` take `titleAs` (`p`, `h2`, `h3` or `h4`) so their title can be a heading. `Modal` takes `placement="top"` for a command palette. All three were gaps Commander hit when it moved to `v0.3.0`.
- Add `Pill`, a status or category label with an optional icon, and tones: `TONES`, `Tone` and `toneClassName()` in React, and `.app-tone-*` classes in `components/tone.css` that set `--app-tone-text`, `--app-tone-fill`, `--app-tone-bg` and `--app-tone-border`. Later components with a `tone` prop use the same names. The contrast test reads `tone.css` directly.
- `components.css` now imports one stylesheet per component from `src/components/`, so components can be added without editing a shared file. The CSS itself is unchanged. A test checks that every file there is imported and sits in the components layer.

## 0.3.0

- Add the first React component, `Button`, from `@eppicenter/ui/react`, with variants `primary`, `secondary`, `ghost` and `danger`, a `loading` state, and `buttonClassName()` for links that should look like buttons. Its styles are plain CSS in the new `components.css`, which `@eppicenter/ui` now imports. React and React DOM are optional peer dependencies, and a test checks that `dist/` bundles neither.
- Add `Modal`, `EmptyState`, `PageError` and `SectionMessage`, also from sampledb3's `src/ui`. Compared with sampledb3's versions: `Modal` moves focus inside and returns it, keeps Tab inside, locks page scroll, closes only the top dialog on Escape, and has one centred layout instead of two; its sizes now grow in order (sampledb3's `xl` was narrower than `lg`). `EmptyState` and `PageError` have their own card style instead of borrowing a dashboard class. `SectionMessage` draws errors in the danger colour. `PageError` takes `retryLabel`.
- `dist/` holds the built components and is committed; CI checks it matches the source.
- Add `--app-info` and `--app-info-text` for informational status, with the same pill recipe as the other statuses.
- Add six category hues, `--app-category-1` to `--app-category-6`, each with a `-text` token, for labels that carry no status, such as entity types. All of them have Tailwind utilities.
- Light theme: `--app-success-text` is now `22 101 52` (was `21 128 61`). A success pill on the page colour was 4.43:1, and on the surface colour 4.23:1.
- The contrast test now checks every pill over the card, the page and the surface colour, not only over the card.
- README: with Vite, use `@tailwindcss/vite`; through `@tailwindcss/postcss` the bundled fonts are left out of the build.

## 0.2.0

- Add `--app-danger`, `--app-danger-hover` and `--app-on-danger` for destructive buttons, in every theme, with Tailwind utilities (`bg-app-danger`, `hover:bg-app-danger-hover`, `text-app-on-danger`). The contrast test checks the label on both fills.

## 0.1.0

- Tokens for eight themes, started from sampledb3 and adjusted to meet WCAG AA; bundled fonts; base styles and shared classes; Tailwind v4 mapping; contrast test.
