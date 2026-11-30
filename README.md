# @eppicenter/ui

Design tokens, shared styles and React components for EPPIcenter's lab apps, so that SampleDB and EPPIcenter Commander look like one family. It holds colour and type tokens for eight themes, the two font families, base styles, a few shared classes, the mapping that turns the tokens into Tailwind v4 utilities, and React components (see [Components](#components)). More follow (see [Next](#next)).

The design language started in sampledb3's web app (`packages/web/src/styles`). A few values differ from sampledb3 so that every theme meets WCAG AA; see [Changes from sampledb3](#changes-from-sampledb3).

## Install

Until the package is published, install it from Git, pinned to a tag:

```sh
pnpm add github:EPPIcenter/eppicenter-ui#v0.8.0
# or, with bun
bun add github:EPPIcenter/eppicenter-ui#v0.8.0
```

To work on the package and an app together, link the local checkout instead (`pnpm add link:../eppicenter-ui`).

## Use

With Tailwind v4, in the app's main stylesheet:

```css
@import "tailwindcss";
@import "@eppicenter/ui/theme.css";
@import "@eppicenter/ui";
```

Without Tailwind, the last line on its own is enough.

With Vite, run Tailwind through the `@tailwindcss/vite` plugin, not `@tailwindcss/postcss`. Through PostCSS, Vite inlines the font CSS without rebasing its `url()`s, so the font files are left out of the build. The build only warns that they "didn't resolve".

```js
// vite.config.js
import tailwindcss from "@tailwindcss/vite";
export default { plugins: [tailwindcss()] };
```

| Import | What it holds |
|---|---|
| `@eppicenter/ui` | `fonts.css`, `tokens.css`, `base.css` and `components.css`, in that order |
| `@eppicenter/ui/tokens.css` | The `--app-*` tokens for the eight themes |
| `@eppicenter/ui/fonts.css` | DM Sans (headings) and Source Sans 3 (body), bundled for offline use |
| `@eppicenter/ui/base.css` | Body and selection styles; `.app-card`, `.app-section-title`, `.app-link`, `.app-mono`, form controls, file inputs, skeleton bars |
| `@eppicenter/ui/components.css` | Styles for the React components, such as `.app-button`; it imports one file per component from `src/components/` |
| `@eppicenter/ui/react` | The React components (JavaScript, not CSS) |
| `@eppicenter/ui/theme.css` | Tailwind utilities such as `bg-app-card`, `text-app-accent`, `text-app-danger-text`, `font-display` |

Base styles sit in the `base` and `components` cascade layers, so Tailwind utilities override them.

## Components

The components are plain React, styled by classes in `components.css`, so they need the stylesheet but not Tailwind. React and React DOM are peer dependencies, never bundled (a test checks `dist/`); apps that only use the CSS do not need them.

```tsx
import { Button, buttonClassName } from "@eppicenter/ui/react";

<Button onClick={save}>Save</Button>
<Button variant="danger" loading={deleting}>Delete run</Button>
<Link to="/runs/new" className={buttonClassName("primary")}>New run</Link>
```

| Component | Notes |
|---|---|
| `Breadcrumbs` | Where the current page sits: a bar of links up the hierarchy, ending in the current page (`aria-current="page"`, never a link). `items` lists `{ label, href? }` from the top down. Like `Sidebar` it knows nothing about routing: pass `renderLink` to draw links with the app's link component. The navigation is named Breadcrumb unless `label` says otherwise. |
| `Button` | Variants `primary` (default), `secondary`, `ghost`, `danger`, `danger-secondary` (a destructive action that is not the main one, such as Remove in a table row: danger text, secondary weight) and `link` (an action that reads as text, with no padding). `size="sm"` is the compact size for tables, toolbars and dense panels. `loading` shows a spinner, disables the button and sets `aria-busy`. `type` defaults to `button`, so a button in a form does not submit it by accident. `className` is added after the button's own classes, and Tailwind utilities in it win. `buttonClassName(variant, { size, loading, className })` gives a link or other element the same look. An on/off button with `aria-pressed` takes the accent tint while on (except `primary` and `danger`). |
| `FilterChip` | One filter in a filter bar: `label` (the filter, such as Tags) and `value` (what it is set to). Its body is a button when given `onClick`, to open the app's own picker (pass `aria-haspopup` and `aria-expanded`), and text otherwise. `active` draws a filter in effect in the accent tint; `onRemove` adds a remove button named "Remove <label> filter" (or `removeLabel`). `add` draws the dashed chip that adds a filter. |
| `Modal` | A dialog rendered into `document.body`. Give it `title` (or `ariaLabel`), `footer` for its buttons, and `size` `sm`, `md` (default), `lg` or `xl`. `placement="top"` puts the panel near the top of the window, for a command palette. It moves focus inside when it opens, keeps Tab inside, stops the page scrolling, and returns focus when it closes. The backdrop, Escape and the close button call `onClose` with the reason, `"backdrop"`, `"escape"` or `"close-button"`, so a command palette can treat Escape differently; a callback that ignores it works too. `closeDisabled` turns all three off, for example while a save runs. When dialogs stack, only the top one answers Escape. It is not a native `<dialog>`, because content that a library portals to `document.body`, such as a dropdown, would sit underneath one. |
| `Banner` | A prominent message at the top of a page or section: the state something is in (`title`), why (children), and what to do (`actions`). `tone` (default `info`) colours it; `icon` sits in a circle before the text, hidden from screen readers. It is a region named by its title, which is an `h2` unless `titleAs` says `h3`, `h4` or `p`. Pass `role="alert"` when it appears as the result of an action. The tone's tint is laid over the card colour, and the contrast test checks the tone's text and body text on it. Use `SectionMessage` for a quiet status line. |
| `Pill` | A small rounded label. `tone` (default `neutral`) picks its colours; `icon` goes before the label, at 12 px, hidden from screen readers. `onRemove` adds a remove button after the label, for a tag the user can take off; name it with `removeLabel`, such as "Remove tag northmere". `variant="solid"` fills it with the tone's colour, for a state that must stand out, such as Archived at the top of a record. |
| `Tabs` | Underline tabs. Pass `tabs` (each with `value`, `label`, and optionally `count`, `badge` or `disabled`), `value`, `onChange` and a `label` for the tab list. Children become the selected tab's panel, linked to its tab; leave them out to render the panel yourself. Only the selected tab is in the Tab order; the arrow keys, Home and End move and select. The selected tab is drawn in `--app-accent`. |
| `DataTable` | A table of rows. Each column has `key` and `label`, and optionally `cell` (a renderer; otherwise the row's `key` field), `sortable`, `align: "end"` for numbers and `wrap` for long text. It draws what it is given: pass rows already sorted, filtered and paged, and `sort` (`column`, `direction`, `onChange`) to show the sort and hear header clicks; a click anywhere in a sortable header cell sorts, and its button gives keyboard access. `onRowClick` makes rows open on click, Enter or Space, with one row in the Tab order and the arrow keys, Home and End moving between rows; clicks on a button or link inside a row are left to that control. `density="compact"` for dense cards; `empty` for no rows. `selectedRowKey` marks the row whose details are open elsewhere (aria-current and an accent bar); `getRowTone` tints a row with a tone, such as `danger` for a failing control; `getRowClassName` adds classes; `getRowAriaLabel` names a row. Put it in a card with `overflow: hidden` for rounded corners. |
| `EmptyState` | A card that stands in for an empty list or page: `title`, optional `description` and `action`. `titleAs` (`p` by default, or `h2` to `h4`) makes the title a heading when the card replaces a section that had one. |
| `PageError` | Like `EmptyState`, for a page that failed to load, announced as an alert. `onRetry` adds a "Try again" button; `retryLabel` changes its text. Takes `titleAs` like `EmptyState`. |
| `SectionMessage` | One status line inside a section or tab. `variant="loading"` (default) is announced politely; `variant="error"` is an alert in the danger colour. `align="start"` drops the padding and centring, for a line inside a dense section. |
| `SegmentedControl` | Mutually exclusive choices side by side, such as Upload or Adopt: `label` names the group, `options` lists `{ value, label, disabled? }`, and `value` with `onChange` hold the choice. It is a radio group with one Tab stop; the arrow keys, Home and End move the choice and skip disabled options. `size="sm"` is compact. |
| `SidePanel` | A panel beside a list that shows one item more closely without leaving it: `title` (its name for screen readers; `h2` unless `titleAs`), optional `eyebrow` above it, `onClose` for a close button, and `footer` pinned below the scrolling body. It is not a dialog, and the app positions it and gives it a height. `actions` puts controls in the header before the close button. `variant="inline"` makes it a bordered card in the page flow, as wide as its grid cell, instead of a docked column. |
| `Sidebar` | The app's side navigation frame: `header`, optional `beforeNav` (a search button), titled `sections` of items, and `footer`. An item is a link (`href`), an external link (`external`, new tab), an action (`onClick`) or a group (`children`, opens and closes; starts open when a child is active). The app marks `active` items, so no router is needed; pass `renderLink` to draw internal links with the router's `Link`, and `onNavigate` to close a mobile drawer. 208 px wide (`--app-sidebar-width`); the app positions it and gives it a height. An item can show `count` (a small badge) or any `badge` after its label; an action that opens a panel, drawer or menu passes `expanded` and `controls` (aria-expanded, aria-controls) and renders what it opens itself. |
| `Steps` | A horizontal step marker for a multi-step task. `steps` names each step; `current` is the index of the current step (pass `steps.length` when all are done). Done steps show a check, the current one has `aria-current="step"`, and each says its state in words (Done, Current step, Step N), so nothing depends on colour. The list is named Progress unless given `aria-label`. `orientation="vertical"` stacks the steps, for narrow spaces or long names. |

Every component takes `className` (`Modal` takes `panelClassName`, `contentClassName`, `titleClassName`, `overlayClassName` and `backdropClassName`), added after its own classes.

### Page layout with a sidebar

The toolkit does not ship a page frame yet. This is the shape Commander uses: a row with the sidebar pinned to the window's height, and a main area that may shrink and scrolls with the page.

```tsx
<div className="page">
  <Sidebar label="Main" sections={sections} />
  <main>{page}</main>
</div>
```

```css
/* In the app's own stylesheet */
.page { display: flex; min-height: 100dvh; }
.page > .app-sidebar { position: sticky; top: 0; height: 100dvh; flex-shrink: 0; z-index: 10; }
.page > main { flex: 1; min-width: 0; container-type: inline-size; }
```

`min-width: 0` lets wide tables scroll inside the main area instead of widening the page. sampledb3 instead fixes the sidebar to the left edge and gives the main area a matching left margin, and on small screens turns the sidebar into a drawer (off-screen until opened, with an overlay); that stays in the app.

### Tones

A tone is a colour role, shared by every component with a `tone` prop: the statuses `success`, `danger`, `warning` and `info`; `neutral` for plain labels; and `category-1` to `category-6` for labels that sort without judging. `TONES` lists them and `toneClassName(tone)` gives the class. Each `.app-tone-*` class (in `components/tone.css`) sets four variables that a component's CSS reads:

| Variable | Holds | Use |
|---|---|---|
| `--app-tone-text` | RGB triplet | words: `rgb(var(--app-tone-text))` |
| `--app-tone-fill` | RGB triplet | dots, icons, solid accents |
| `--app-tone-bg` | colour | the tint behind the words |
| `--app-tone-border` | colour | the edge |

The contrast test reads `tone.css` and checks each tone's text, and body text (`--app-text`), on its background, laid over the card, the page and the surface colour, in every theme.

## Themes

Set `data-theme` on `<html>`. Light is the default when the attribute is missing.

`light`, `dark`, `sepia`, `high-contrast`, `ocean`, `warm-dark`, `forest`, `rose`

Each theme also sets `color-scheme`, so native scrollbars and form controls match. To follow the operating system's setting, as Commander does:

```js
const dark = window.matchMedia("(prefers-color-scheme: dark)");
const apply = () => (document.documentElement.dataset.theme = dark.matches ? "dark" : "light");
apply();
dark.addEventListener("change", apply);
```

To compare the themes, run `pnpm install` and open `preview/index.html`.

## Tokens

Colours are space-separated RGB, so they take an alpha: `rgb(var(--app-accent) / 0.2)`.

| Group | Tokens |
|---|---|
| Surfaces | `--app-bg` (page), `--app-surface` (bars, table headers), `--app-card` |
| Accent | `--app-accent`, `--app-accent-hover`, `--app-accent-muted` (tint), `--app-accent-on-tint` (text on the tint), `--app-on-accent` (text on an accent fill) |
| Text | `--app-text`, `--app-text-muted` |
| Lines | `--app-border`, `--app-bg-grid` |
| Status fills | `--app-trend-up` (success), `--app-trend-down` (danger), `--app-standard` (warning), `--app-standard-muted`, `--app-badge`, `--app-badge-bg` |
| Status text | `--app-success-text`, `--app-danger-text`, `--app-warning-text` |
| Info | `--app-info` (fill), `--app-info-text` |
| Categories | `--app-category-1` to `--app-category-6` (fills), each with a `-text` token |
| Destructive actions | `--app-danger` (button fill), `--app-danger-hover`, `--app-on-danger` (its label) |
| Type | `--app-font-sans`, `--app-font-display`, `--app-font-mono` |
| Chart series | `--app-series-1` to `--app-series-8`, `--app-series-other` |
| Chart scale | `--app-chart-1` to `--app-chart-8` |
| Selection | `--app-selection-bg`, `--app-selection-fg` |

Use a status fill for dots, tints and borders, and the matching status text token for words. A status pill is the text token on its fill at 10 % (12 % for warning), with a 30 % border, on a card, the page or the surface colour. Info works the same way: `--app-info-text` on `--app-info` at 10 %. Fills used as text are not checked for contrast. A destructive button is `--app-on-danger` on `--app-danger` (Tailwind: `bg-app-danger hover:bg-app-danger-hover text-app-on-danger`), not white on `--app-trend-down`, which is too light for a white label.

Categories are for labels that sort things without judging them, such as entity types. The six hues are violet, emerald, amber, pink, cyan and slate, in that order; use them in order so that six labels never share a hue. A category pill is `--app-category-N-text` on `--app-category-N` at 12 %, with a 30 % border (Tailwind: `bg-app-category-1/12 text-app-category-1-text border border-app-category-1/30`). Use the status tokens for anything that means good, bad or needs attention.

### Chart colours

Use the series colours for chart marks that tell things apart without ranking them, such as one slice per specimen type, and the chart scale (one hue family) for ordered values. The category hues are for labels, not chart marks: they are too close in lightness, and slate reads as grey.

The eight series colours come in a fixed order and are checked in every theme by `test/series.test.mjs`: each sits in a lightness band for its colour scheme and is not greyish, neighbours stay apart with full colour vision and for red-weak and green-weak readers, and the first three stay apart in every pair. In the high-contrast theme each has 3:1 contrast on the card. In the light themes four are below 3:1, so label the marks or offer a table.

- Give a thing the same colour wherever it appears: take its index from a stable order, such as its place in a reference list, not from its rank by size. A filter must not repaint what is left. `seriesColor(index)` returns `rgb(var(--app-series-N))`.
- Never make up a ninth colour. Past eight series, `foldSeries` keeps the largest and gathers the rest into one entry drawn in `--app-series-other`, a grey checked against all eight. A pie chart reads best with five or six slices; past that, use a bar chart.
- A scatter plot puts every pair side by side, and only the first three series stay apart there (`SCATTER_SERIES_COUNT`). With more, add a second cue such as marker shape, or let the reader pick which series to highlight.
- A canvas cannot read CSS variables: resolve the tokens with `getComputedStyle` for the current theme.

## Changes from sampledb3

All themes:

- The fonts are bundled from Fontsource instead of loaded from Google Fonts, so the desktop app works offline.
- Each theme sets `color-scheme`.
- New tokens: `--app-on-accent`, `--app-success-text`, `--app-danger-text`, `--app-warning-text`, `--app-danger`, `--app-danger-hover`, `--app-on-danger`, `--app-info`, `--app-info-text` and the six `--app-category-*` pairs. sampledb3 had no token for text on an accent fill, for status words, for a destructive button, for informational status or for categories, and hard-coded Tailwind palette classes for the last two.

Values changed to meet AA. Each one failed the contrast test with sampledb3's value:

| Theme | Token | sampledb3 | Now | Failed pair |
|---|---|---|---|---|
| light | `--app-accent` | `20 184 166` | `15 118 110` | White label on the primary button, 2.5:1; links, 2.3 to 2.5:1 |
| light | `--app-accent-hover` | `13 148 136` | `17 94 89` | Hovered links, 3.7:1 |
| light | `--app-text-muted` | `100 116 139` | `96 112 135` | Muted text on the surface colour, 4.3:1 |
| light | `--app-selection-bg` | `20 184 166` | `153 246 228` | Selected text, 3.8:1 |
| dark | `--app-text-muted` | `148 163 184` | `161 174 193` | Muted text on a card, 4.0:1 |
| ocean | `--app-accent` | `14 165 233` | `3 105 161` | Links, 2.4 to 2.8:1 |
| ocean | `--app-accent-hover` | `2 132 199` | `7 89 133` | Hovered links, 4.1:1 |
| ocean | `--app-selection-bg` | `14 165 233` | `3 105 161` | Selected text, 2.8:1 |
| warm-dark | `--app-accent-on-tint` | `120 53 15` | `254 243 199` | Text on the accent tint, 1.7:1 |
| rose | `--app-accent` | `225 29 72` | `190 18 60` | Links on the page and surface, 3.9 to 4.3:1 |
| rose | `--app-accent-hover` | `190 18 60` | `159 18 57` | Kept one step darker than the accent |
| rose | `--app-accent-on-tint` | `190 18 60` | `159 18 57` | Text on the accent tint, 4.5:1 rounded down |
| rose | `--app-selection-bg` | `225 29 72` | `190 18 60` | Follows the accent |

The chart palettes are unchanged.

## Change a token

1. Edit `src/tokens.css`. Every theme must define every token that `light` defines.
2. If the token should be a Tailwind utility, add it to `src/theme.css`.
3. Run `pnpm test`. It checks that each theme defines the same tokens, and that every text pair an app draws meets 4.5:1 in every theme. The pairs, and where each appears, are listed in `test/contrast.test.mjs`.

## Change a component

1. Edit the component in `src/react/` and its styles in `src/components/<name>.css`, one file per component. A new file needs an `@import` in `src/components.css` (a test checks none is missing). Style with the tokens, inside `@layer components`; do not use Tailwind classes, which apps would have to generate.
2. Run `pnpm typecheck` and `pnpm test`.
3. Run `pnpm build` and commit `dist/` with the change. Apps install this package from Git, which does not run a build, so `dist/` is what they get. CI fails if `dist/` does not match the source.

## Next

More components, added one at a time as Commander adopts them and sampledb3 switches over. `AsyncPresentation` is the last piece of sampledb3's `src/ui` that could move. The component is plain React, but its helpers (`fromQuery` and friends) read TanStack Query results, so they would stay in the app. Then come the pieces Commander's mockups use: tabs, data table and sidebar.

## Licence

MIT. DM Sans and Source Sans 3 are under the SIL Open Font License 1.1 and come from the Fontsource packages listed in `package.json`.
