# Usage and Integration

Nicolabz Design System provides shared CSS tokens and components, light and dark
themes, and a framework-independent Lucide SVG sprite. Interactive helpers have
no runtime dependencies and are optional. The package is private and is not
published to the public npm registry.

## Installation

Install a tagged release or commit from GitHub and keep the lockfile in the
consuming application:

```sh
npm install "github:Diuxx/nicolabz-design-system#REF"
```

Replace `REF` with a verified tag or commit SHA. The package exports
`theme.css`, `themes.css`, `components.css`, `tables.css`, `typography.css`, `decorations.css`, `icons.css`,
`icons.svg`, `landscape.svg`, `theme.js`, `components.js`, `controls.js`,
`calendar.js`, `month-picker.js`, `motion.css`, `motion.js`, `layout.css`, `workspace.css`,
`fonts.css`, the font files under `fonts/`, and `select-menu.js`.

### Moving from 0.5 to 0.6

- The default theme is now `cortex`. To keep the previous colors, load
  `themes/forest.css` and set `data-palette="forest"` on the root element.
- Custom themes need eight more colors: `soft`, `bubble`, `dots`, `frame`, `nav`,
  `navText`, `navActive` and `navActiveText`.
- Corner sizes are 6px (`xs`), 10px (`sm`), 14px (`md`), 20px (`lg`), 28px (`xl`)
  and `full`. `--radius-sm` was 8px.
- Buttons are fully rounded and 40px high. Fields use `--control-field-height` (44px).
- Panels, dialogs and fields have no visible border at rest.
- Toasts appear centered above the bottom of the page. `.nz-toast-region-bottom` is no
  longer needed; use `.nz-toast-region-top` or `.nz-toast-region-end` to move them.

## CSS and Theme

Import the required styles through the application's bundler:

```js
import "@nicolabz/design-system/theme.css";
import "@nicolabz/design-system/components.css";
import "@nicolabz/design-system/icons.css";
```

`typography.css`, `decorations.css` and `fonts.css` are optional. `fonts.css` loads the
Hanken Grotesk files from `../fonts/`; without it, the system font is used. In Angular, add global
styles through the build configuration rather than importing them per
component. `theme.js` accesses `window` and `document`; run it only in the
browser. For static HTML, load it synchronously in `<head>` if the theme should
be applied before first paint.

### Changing the theme

Every color lives in one file per theme, with a light and a dark mode:

```text
tokens/palette.json            default theme name, spacing, radii, controls, layers
tokens/themes/cortex.json      default colors (green)
tokens/themes/<name>.json      forest, ocean, indigo, plum, terracotta, honey, monochrome
        |
        v  npm run build
src/styles/theme.css           shared dimensions and the default theme
src/styles/themes/<name>.css   optional stylesheet for each theme
src/styles/themes.css          imports every theme
```

- Change the default for every application: set `theme` in
  `tokens/palette.json`, then run `npm run build`.
- Create a theme: copy a file in `tokens/themes/`, update `name` (it must match
  the file name), `label` and the colors, then run `npm run build`.
- Use another theme in one application: load its stylesheet after `theme.css` and
  set `data-palette` on the root element. Light and dark modes keep working.

```html
<html data-palette="monochrome">
<link rel="stylesheet" href="/assets/nicolabz/styles/theme.css">
<link rel="stylesheet" href="/assets/nicolabz/styles/themes/monochrome.css">
```

To let users switch, load `themes.css` and call
`window.nicolabzTheme.setPalette("ocean")`. The choice is stored in the browser
and restored by `theme.js` before first paint; `setPalette(null)` restores the
application's default and `getPalette()` returns the active name or null.
`initializePalettePicker(fieldset)` connects a `.nz-theme-picker` and returns a
cleanup function. Both changes emit `nicolabz-theme-change` with `theme` and
`palette` in `event.detail`.

The build rejects missing, unknown or invalid colors. Tests check the contrast of
every theme.

## Application layout

To adopt the Pécule-inspired application layout, also load the following
after theme and component styles:

```js
import "@nicolabz/design-system/typography.css";
import "@nicolabz/design-system/decorations.css";
import "@nicolabz/design-system/layout.css";
```

Use `class="nz-base"` on the body and the shared shell, navigation,
profile/settings disclosure and page structures described in
[APP-SHELL.md](APP-SHELL.md) and [PAGE-PATTERNS.md](PAGE-PATTERNS.md).
The [shell demo](../demo/app-shell.html) and [pattern demo](../demo/page-patterns.html)
show real markup with no framework dependency. The layout stylesheet is opt-in;
existing applications are unaffected unless they adopt its classes.

Initialize the theme action with
`window.nicolabzTheme.initializeToggle(button)` after mounting the markup;
call the returned cleanup function on unmount. Load `theme.js` once before paint.
Initialize the settings disclosure using the existing dropdown helper.

### Account and synchronization status

Applications with a Google account show its picture and a status at the end of the header:

```html
<div class="nz-header-actions">
  <span class="nz-status-indicator nz-status-persistent" data-state="success">
    <span class="nz-status-dot" aria-hidden="true"></span>
    <span class="nz-status-label">Synchronisé</span>
  </span>
  <!-- theme toggle -->
  <details class="nz-dropdown nz-profile-menu">
    <summary class="nz-profile-trigger" aria-label="Compte et sauvegarde">
      <span class="nz-avatar" aria-hidden="true">N<img src="https://…" alt="" referrerpolicy="no-referrer"></span>
    </summary>
    <div class="nz-dropdown-panel">…</div>
  </details>
</div>
```

```js
const { label, tone } = window.nicolabzComponents.syncStates.driveExpired; // "Drive à réautoriser", "error"
```

- The status is informative only: the avatar opens the menu, which holds the actions.
- `.nz-status-persistent` stays visible at 590px and below, where a plain
  `.nz-status-indicator` is hidden. A long label wraps there, and
  `.nz-status-label` cuts a word that does not fit; repeat the state in the menu.
- `syncStates` holds the shared French wording: `checking`, `local`, `connected`,
  `syncing`, `synced`, `pending`, `offline`, `unavailable`, `signedOut`,
  `driveRequired`, `driveExpired` and `failed`. Set `data-state` to `tone`, or remove it
  when `tone` is `null`. The application decides which state applies.
- `.nz-avatar` shows the initial until the picture loads, or when it fails
  (`components.js` then hides the picture). Leave the
  image out when there is no picture, and use the `user` icon without an account.
  Allow the picture's host in the `img-src` content security policy.

Use the generated stacking tokens in ascending order: `--z-base`,
`--z-sticky`, `--z-dropdown`, `--z-header`, `--z-overlay`, `--z-modal` and
`--z-toast`. The header creates its own stacking context above sticky content.
An open profile menu raises its isolated shell to the header layer as well.
These values order sibling contexts. Native modal dialogs occupy the browser
top layer regardless of these values.

## Workspace

`workspace.css` is the full-screen layout of Cortex. Load it after `components.css`
and `icons.css`. The [workspace demo](../demo/workspace.html) has the complete markup of
each part, and the [sign-in demo](../demo/sign-in.html) shows the page before it.

The pages in `demo/examples/` show how far a layout can move away from the workspace
with the same tokens and components: a dial, a cooking mode, an illustrated plan, a
newspaper and a horizontal journey. Their layout styles are examples, not public classes.
They also combine the shared [animations](#animations) with their own; endless loops carry
`.example-loop` so that the pause button of the menu can freeze them.

```html
<div class="nz-workspace">
  <main class="nz-workspace-surface">
    <div class="nz-workspace-controls">…</div>
    <nav class="nz-side-nav" aria-label="Main navigation">
      <a href="#search" aria-current="page" aria-label="Search">
        <svg class="nz-icon" aria-hidden="true"><use href="/icons.svg#search"></use></svg>
        <span class="nz-expand-label">Search</span>
      </a>
    </nav>
    <section class="nz-workspace-page nz-workspace-page-content">…</section>
  </main>
</div>
```

- Each `.nz-workspace-page` scrolls on its own. Hide the others with `hidden`.
- On hover or keyboard focus, `.nz-side-nav` widens and shows all its names.
- At 740px and below, the navigation becomes a row of icons at the top center,
  without their names. Give each link an `aria-label`. Four entries fit.
- `.nz-columns` shows one column at a time at 900px and below. Set `data-step` to
  `list`, `detail` or `reader`.
- `.nz-workspace-background` accepts any decoration, such as a canvas. Honor
  reduced-motion preferences in the application.

## Using Icons

Serve `src/icons/icons.svg` as a static asset in the consuming application.
Copy it into the application's public assets directory (for example
`assets/nicolabz/icons.svg`) and reference its URL from any framework or plain
HTML:

```html
<svg class="nz-icon" aria-hidden="true">
  <use href="/assets/nicolabz/icons.svg#search"></use>
</svg>
```

The curated names are grouped in [`tokens/icons.json`](../tokens/icons.json);
all are shown in the component gallery.

Icons inherit `currentColor`. `.nz-icon` defaults to 20px; `.nz-icon-sm` and
`.nz-icon-lg` use 16px and 24px. Decorative icons should use
`aria-hidden="true"`. Give a meaningful standalone icon an accessible name:

```html
<svg class="nz-icon" role="img" aria-labelledby="search-icon-title">
  <title id="search-icon-title">Search</title>
  <use href="/assets/nicolabz/icons.svg#search"></use>
</svg>
```

No icon runtime or framework wrapper is required. Native `<svg>` and `<use>`
work in HTML, Angular, React, Vue, Eleventy, and other environments that serve
the sprite and allow same-origin SVG references.

## Components and Accessibility

Use the `nz-` prefix for new integrations. The component catalog is
[`tokens/components.json`](../tokens/components.json), and examples are shown
in the [component gallery](../demo/index.html). Associate form labels with
their controls, use native `disabled` and `readonly` attributes, and connect
validation messages using `aria-invalid` and `aria-describedby`.

### Ghost buttons, list rows and badges

Use one appearance modifier with `.nz-button`: primary, secondary, or
`.nz-button-ghost`. Ghost buttons have no resting border or background; they
are suited to low-emphasis actions, including icon buttons. They retain the
shared focus, disabled, loading and size behavior.

Compose a full-width data row with
`.nz-button.nz-button-secondary.nz-list-row`. Contents are left-aligned and
distributed between the two edges. Add a shared size modifier if necessary.
Use a native button for an action, `disabled` when unavailable, and
`aria-pressed="true|false"` only when the row actually toggles selection.
Keep the accessible name stable and provide a visible selection indicator.
Update the pressed state in the consuming application. Do not nest buttons,
links or other interactive elements inside the row; use separate controls
when a data item has independent actions.

```html
<button class="nz-button nz-button-ghost nz-control-sm" type="button">Today</button>
<button class="nz-button nz-button-secondary nz-list-row" type="button" aria-pressed="true">
  <span>Reports</span><span aria-hidden="true">Selected</span>
</button>
<span class="nz-badge nz-badge-warning">Attention required</span>
```

Badges are static indicators: use `.nz-badge` alone for neutral status or
combine it with `.nz-badge-success`, `.nz-badge-warning`, `.nz-badge-error`,
or `.nz-badge-info`. Use meaningful visible text; do not communicate status
through color alone. Warning and error have separate semantic theme tokens.

### Progress

For a single determinate value, use native `<progress class="nz-progress">`
with a label and valid `value` and `max`. Show the value in visible text.

```html
<label for="upload-progress">Files imported (6/10)</label>
<progress class="nz-progress" id="upload-progress" value="6" max="10">60%</progress>
```

For two values on the same scale, use `.nz-progress.nz-progress-dual`. The
hatched forecast is behind the solid actual fill, so the two are distinguishable
without relying on color alone. Both start at zero; they are overlaid, not added.

```html
<span id="project-progress-label">Project completion</span>
<div class="nz-progress nz-progress-dual" role="progressbar"
     aria-labelledby="project-progress-label" aria-valuemin="0" aria-valuemax="100"
     aria-valuenow="45" aria-valuetext="45% complete, 75% forecast"
     style="--nz-progress-value: 45%; --nz-progress-forecast: 75%;">
  <span class="nz-progress-forecast" aria-hidden="true"></span>
  <span class="nz-progress-fill" aria-hidden="true"></span>
</div>
<p>Complete: 45% · Forecast: 75% · Target: 100%</p>
```

Set the two custom properties to percentages calculated from the same
positive maximum. The stylesheet clips visual fills to 0–100%; the actual
fill is always in front, including when actual exceeds forecast. If forecast
is below actual, its value remains available in the text. Do not use the visual
clamp as input validation: the application must validate numeric values,
keep `aria-valuenow` in range, and update the CSS, accessible value text and
visible labels together. This component does not compute forecasts or domain
metrics itself. Use the existing spinner for indeterminate loading.

### Alerts, dialogs and notifications

Combine `.nz-alert` with `.nz-alert-info`, `.nz-alert-success`,
`.nz-alert-warning`, or `.nz-alert-error`. Include a text label so the meaning
does not depend on color. For dynamically inserted urgent errors, use an
appropriate live region; do not make every static alert assertive.
A button goes under the text. To center the icon, the text and the button on one
line, add `.nz-alert-inline` and wrap the text in one element:

```html
<div class="nz-alert nz-alert-info nz-alert-inline" role="status">
  <span>Nouvelle version disponible.</span>
  <button class="nz-button nz-button-primary" type="button">Recharger</button>
</div>
```

Use `<dialog class="nz-dialog" aria-labelledby="dialog-title">` with a visible
heading and open it with `showModal()`. A `<form method="dialog">` can provide
close and confirmation buttons; inspect `dialog.returnValue` in the `close`
event. For forms that submit data, validate and submit normally before closing
the dialog. Native modal behavior handles focus containment and Escape. Return
focus to the opening control if it is still available.

Load `components.js` as a browser script for its optional helpers:

```html
<script src="/assets/nicolabz/components.js" defer></script>
<div id="notifications" role="status" aria-live="polite" tabindex="-1"></div>
```

With a browser bundler, import `@nicolabz/design-system/components.js` instead.
This script attaches its API to `window` and must not run during server-side
rendering.

```js
const region = document.getElementById("notifications");
const dismiss = window.nicolabzComponents.showToast(region, "Saved", {
  duration: 0,
  dismissLabel: "Dismiss"
});
// Call dismiss() to remove it programmatically.
```

`duration` is in milliseconds; zero (the default) keeps the toast until
dismissed. The helper adds a dismissal button and treats the message as text.
Use a persistent toast for important information or actions so users have
enough time to read it. The live region must exist before a toast is inserted
and be focusable to receive focus if its dismissal button had focus.

For a one-shot action, pass `action: { label: "Undo", onClick: undo }`.
The toast is dismissed before the callback runs. The application owns the
operation, concurrency checks and error reporting. Set `replace: true` to
remove previous helper-created toasts in the same region immediately and
invalidate their actions. By default messages stack.

Use `.nz-dialog-small` for a confirmation. For a deletion, put Cancel first and a
`.nz-button-danger` action second.

### Cortex components

Load `select-menu.js` and call it once. It opens a searchable list over every
single-choice `select`, including those added later. The native select keeps its value,
its events and its validation.

```js
const dispose = window.nicolabzSelectMenu.initializeSelectMenus();
```

`optgroup` becomes a title and `data-detail` on an option a note on the right. Search
appears from nine options. `data-native` on a select keeps the browser list.

```js
const components = window.nicolabzComponents;
components.initializeFloatingCard(trigger, card, { onOpen });
components.initializeTree(tree);
components.initializeHistoryRow(row, { onRename: (title) => save(title) });
```

- **Floating card**: non-modal; one stays open at a time. Escape and an outside press
  close it. `onOpen` may be asynchronous and return `false` to cancel. The returned
  object has `open()`, `close()` and `destroy()`.
- **Tree**: folds branches and links each checkbox to those below. Call `refresh()`
  after changing checkboxes in code.
- **History row**: shows rename and delete actions and edits the title in place. The
  application asks for confirmation before deleting.

The other components need no script: round, expanding and text buttons, chips, checklist,
setting card, save bar, gauge, distribution, metric strip, file list and bubble count.
Their markup is in the gallery and their rules in `tokens/components.json`.

### Compound fields and file selection

Copy the markup from each linked gallery example. Load `controls.js` after
the HTML or use a deferred script. The examples below use the browser global
`const controls = window.nicolabzControls`. Initializers bind only the supplied
root and return the same instance until `destroy()` is called. Destroy before
unmounting. Use unique label and control IDs in repeated forms.

**[Stepper](../demo/index.html#stepper).** Call
`controls.initializeStepper(root)` on `.nz-stepper`. Use a labelled number
input between two `type="button"` elements with `data-decrement` and
`data-increment`. Native min, max and step apply. With `step="any"` use
`data-step="0.5"` for half-unit increments while allowing finer manual input.
Buttons emit bubbling input and change events on the field when its value
changes. Call `refresh()` after changing values, bounds, disabled or readOnly
programmatically.

**[Input group](../demo/index.html#input-group).** Inside `.nz-form-panel`,
wrap the input and adjacent select, button or affix span in `.nz-input-group`.
Keep the label outside the group. Label every control, including units.
Only hide decorative affixes from assistive technology.

**[Combobox](../demo/index.html#combobox).** Put the submitted name on the
hidden input only. Give the search input a label and give the listbox its own
accessible name. The hidden value can preselect an item at initialization.

```js
const city = controls.initializeCombobox(document.querySelector(".nz-combobox"), {
  items: [{ id: "set", label: "Sète" }, { id: "tls", label: "Toulouse" }],
  limit: 50, empty: "No matches", loading: "Loading…", invalid: "Choose a city."
});
```

Use unique nonempty string IDs. Search ignores accents and case, matches
words in any order and ranks prefixes first. Arrows highlight, Enter selects,
and Escape closes. Editing clears the old ID and unmatched text blocks native
form submission. Listen for change on the hidden field. Use `clear()`,
`setItems(items)` and `setLoading(boolean)` for application-driven updates.
Replacing the list clears a selection no longer present. The list is positioned
inside its parent, so avoid clipping ancestors.

**[Drop zone](../demo/index.html#dropzone).** Initialize a native button,
including an equivalent keyboard and touch action. For internal drags, set
`type` to the same MIME type used by the source and validate the transferred
value in your handler. File drops use `"Files"` by default.

```js
controls.initializeDropzone(button, {
  onActivate: () => fileInput.click(),
  onDrop: transfer => handleFiles(transfer.files)
});
fileInput.addEventListener("change", () => handleFiles(fileInput.files));
```

**[Image picker](../demo/index.html#image-picker).** Call
`controls.initializeImagePicker(root, { maxBytes: 5242880 })`. It initializes
its own drop zone. Optional `loading` and `invalid` strings localize feedback.
Include both the capture input and its button or omit both. Camera availability
depends on the device. A valid local image replaces the preview after decoding.
Listen for `nz-image-change` on the root. Read `event.detail.file` or
`getFile()` and append it to your own FormData. The native input is cleared
so the same image can be reselected. `clear()` reports null and `destroy()`
releases preview URLs. The component performs no upload, compression or storage.

**[Detailed rows](../demo/index.html#list-rows)** use `.nz-list-row-detail`
with a leading icon or image, `.nz-row-copy` and trailing metadata. Put a
secondary action beside the row inside `.nz-row-actions` so both remain
independent focus targets. **[Segmented tiles](../demo/index.html#segmented-control)**
add `.nz-segmented-tiles` to a radio group. Place an icon, label and count
inside each radio's adjacent span.

### Form controls, loading and icon buttons

By default, buttons use a 40px minimum height, increasing to at least 44px for coarse
pointers. Form inputs, selects and tabs use 44px. The values come from
`--control-height`, `--control-touch-height` and `--control-field-height`. Long text and larger fonts may
increase the rendered height.

Apply one optional size modifier directly to a button or icon button, or to a
single-line input or select inside `.nz-form-panel`. Sizes use shared height and spacing
tokens; button colors, states and form semantics remain unchanged.

| Modifier | Minimum height | Intended use |
| --- | --- | --- |
| `.nz-control-sm` | `--control-height-sm` (32px) | Dense tables, filters and compact actions |
| `.nz-control-md` | `--control-height` (40px) | Default actions; omitting the class is equivalent on a button |
| `.nz-control-lg` | `--control-height-lg` (48px) | Prominent actions and key input fields |

Use matching sizes for related controls. On coarse pointers the small and medium
minimum heights become 44px, while large remains at least 48px. Icon buttons
also adapt their width. The size modifiers do not replace the textarea, checkbox,
radio, tab or switch layout.

```html
<div class="nz-form-panel">
  <label class="nz-field-label" for="query">Search</label>
  <input class="nz-control-sm" id="query" type="search">
  <button class="nz-button nz-button-primary nz-control-sm" type="button">Search</button>
</div>
```

Use `.nz-field-label` on a field label for consistent spacing. Fields in an
`.nz-form-panel` remain full width; add `.nz-form-panel-compact` to the panel
when a short field, such as a position selector, should use a narrower width.
Use `.nz-control-row` to align related controls and wrap them on small screens.

Use `<label class="nz-switch"><input type="checkbox" role="switch"> …</label>`
for a switch. Native checkbox state and `disabled` remain available. Use
`<input class="nz-radio" type="radio">` in a labelled `<fieldset>` with a
shared `name`. Use `.nz-choice` on a wrapping label to align a checkbox or
radio with its text and provide a larger interaction target. Native keyboard
and form behavior apply.

Place `.nz-spinner` inside a `.nz-loading` status with a text label and mark
the spinner `aria-hidden="true"`. The optional `.nz-spinner-sm` and
`.nz-spinner-lg` classes provide smaller and larger sizes. Mark decorative
`.nz-skeleton` placeholders as hidden from
assistive technology and provide a loading status. Reduced-motion preferences
disable spinner animation.

Combine `.nz-button`, a button variant, and `.nz-icon-button`; provide an
accessible name on the button and hide its decorative SVG from assistive
technology. Native `disabled` is supported.

### Segmented control and calendar

Use a segmented control for a small group of mutually exclusive choices,
not for navigating unrelated pages. It uses native radio buttons and needs
no script. Each group has a unique radio name and an accessible legend.

```html
<fieldset class="nz-segmented-control">
  <legend class="nz-segmented-legend">Display</legend>
  <label><input type="radio" name="display" value="list" checked><span>List</span></label>
  <label><input type="radio" name="display" value="grid"><span>Grid</span></label>
</fieldset>
```

The optional calendar helper generates a standalone date selector from an
empty container. It does not own application state or require a dialog.
Load the shared theme and component CSS, then load `calendar.js` as a
browser script (or import `@nicolabz/design-system/calendar.js` in the
browser).

```html
<div class="nz-calendar" id="date-picker"></div>
<script src="/assets/nicolabz/calendar.js" defer></script>
```

Initialize after the DOM and script are ready:

```js
const element = document.querySelector("#date-picker");
const picker = window.nicolabzCalendar.initializeCalendar(element, {
  locale: "en-GB",
  mode: "week",
  value: "2026-12-09",
  min: "1900-01-01",
  max: "2100-12-31"
});
element.addEventListener("nz-calendar-change", (event) => {
  // event.detail.value is a civil ISO date, not a UTC timestamp.
  console.log(event.detail.value);
});
```

- Default view is week; month view uses six Monday-first rows to keep the
  layout stable. Previous/next moves by the visible period. Month and year
  selectors jump directly without changing the selected value; the day
  is clamped when the target month is shorter. Today selects the current
  local civil date.
- `value` is an ISO date (YYYY-MM-DD) or null. If omitted there is no
  selection; browsing starts today (clamped to bounds). Set `min`/`max`
  to valid ordered ISO dates in years 0002–9998; defaults are 1900–2100.
  Dates outside bounds are disabled. `today` can be overridden with an ISO
  date for deterministic tests.
- Labels are localized in French/English by default from `locale`; use
  `labels` to override week, month, year, today, previous, next and view.
  Weekday, month and full date names follow the locale using Gregorian
  dates. The selected date, today and adjacent-month dates are distinct.
- The grid uses a single tab stop. Arrow keys move by day/week, Home/End
  move to the start/end of the week, Page Up/Down moves by month, and
  Shift+Page Up/Down moves by year. Enter/Space selects the focused day.
  Native radio/select keyboard interaction remains available.
- `getValue()`, `setValue(isoOrNull)`, `getMode()`, `setMode("week"|"month")`
  and `destroy()` are returned. Programmatic changes do not emit user-selection
  events; user selection emits only when the value changes. Reinitializing
  the same container returns its existing instance. Call `destroy()` when
  unmounting if the container will be reused.
- The calendar is fluid; on exceptionally narrow touch containers the grid
  scrolls locally to preserve 44px targets. The consuming application
  controls selection persistence, business rules and optional dialog opening
  or closing. Do not copy date logic into each consuming app.

### Month picker

Use the month picker to browse periods. Load `month-picker.js`, then initialize
an empty `.nz-month-picker` container:

```js
const picker = window.nicolabzMonthPicker.initializeMonthPicker(element, {
  value: "2026-12", min: "2020-01", max: "2030-12", locale: "en"
});
element.addEventListener("nz-month-change", (event) => console.log(event.detail.value));
```

Values are ISO months (YYYY-MM). `value` defaults to the current month and the
bounds default to 1900-01 and 2100-12. `labels` overrides the French or English
texts. Horizontal swipes on the bar change the month; Escape and outside clicks
close the panel. `getValue()`, `setValue(month)` and `destroy()` are returned;
`setValue` does not emit an event.

### Scene cards and illustration

`.nz-scene` highlights one key figure over a landscape. The card and the artwork
use the `--color-scene-*` tokens. Reference the symbol from the application's
origin; an `img` element would not receive the theme colors:

```html
<section class="nz-scene" aria-label="Available balance">
  <svg class="nz-scene-art" aria-hidden="true"><use href="/assets/nicolabz/illustrations/landscape.svg#landscape"></use></svg>
  <p class="nz-scene-label">Available balance</p>
  <p class="nz-scene-value">1,340 €</p>
</section>
```

Add `.nz-scene-compact` for previews inside a panel. Optional parts are
`.nz-scene-metrics`, `.nz-scene-level` and `.nz-scene-action`.

### Data display

- `.nz-tone-1` to `.nz-tone-8` select a `--color-data*` token for
  `.nz-icon-badge` and `.nz-dot`. `data-level` (`negative`, `warning`,
  `neutral`, `positive`) selects a level color. Always add a text label.
- `.nz-row-list` removes individual borders from detail list rows. Place a
  `.nz-check-toggle` beside the row in `.nz-row-actions`; the application
  updates its `aria-pressed` state.
- `.nz-summary-list` (a `dl`) aligns labels and values; `.nz-legend` explains
  levels or series.
- `.nz-ring` displays the conic gradient supplied in `--nz-ring`.
  `.nz-bar-chart` contains `.nz-bar` buttons sized by `--nz-bar-value`, a
  percentage of the maximum. Provide every value as text or in the accessible
  name.
- `.nz-icon-picker` and `.nz-range` rely on native radio and range inputs.

Opt-in variants: `.nz-segmented-surface`, `.nz-progress-slim`,
`.nz-accordion-plain`, `.nz-dialog-sheet` (a bottom sheet at 590px and below)
and `.nz-top-nav-icons`.

### Animations

Animations are opt-in. Load `motion.css` after `components.css`, and `motion.js`
for scroll and pointer effects. The [animation gallery](../demo/animations.html)
shows each one with its markup.

```js
const motion = window.nicolabzMotion;
motion.reveal();                         // .nz-reveal, .nz-reveal-group, .nz-reveal-bars
motion.revealTitle(title, { by: "word" });
motion.halo();                           // .nz-halo
motion.pinned(section);                  // .nz-pinned
motion.countUp(element, { to: 1340 });   // or a data-value attribute
motion.play(field, "nz-shake");          // or "nz-pop"
await motion.transition(() => showDetail());
```

`reveal`, `revealTitle`, `halo`, `pinned` and `countUp` return a cleanup function;
call it when unmounting. `.nz-press`, `.nz-lift`, `.nz-icon-swap`,
`.nz-accordion-fluid`, `.nz-loading-swap` and `.nz-check-draw` need no script.

- Durations: `--duration-fast` (hover and press), `--duration-base` (components)
  and `--duration-slow` (entrances). Easings: `--ease-standard`, `--ease-enter`
  and `--ease-emphasized`. Change them under `motion` in `tokens/palette.json`.
- With `prefers-reduced-motion`, content appears in its final state.
- Use one or two of title reveal, pinned section, shared transition and aurora
  per page. Aurora moves continuously, so give users a pause control.
- For a shared transition, give the same unique `view-transition-name` to the
  thumbnail before the update and to the detail after it. Browsers without View
  Transitions apply the update immediately.

### Tabs and disclosure controls

Tabs are progressively enhanced: before initialization all panels remain
visible. Provide uniquely identified buttons and panels as follows, then call
the helper once after inserting the markup:

```html
<div class="nz-tabs" id="settings-tabs">
  <div class="nz-tab-list" aria-label="Settings">
    <button class="nz-tab" id="tab-general" type="button" aria-controls="panel-general">General</button>
    <button class="nz-tab" id="tab-security" type="button" aria-controls="panel-security">Security</button>
  </div>
  <div class="nz-tab-panel" id="panel-general" tabindex="0">General settings</div>
  <div class="nz-tab-panel" id="panel-security" tabindex="0">Security settings</div>
</div>
```

```js
window.nicolabzComponents.initializeTabs(document.getElementById("settings-tabs"));
```

The helper sets tab roles and selection, hides inactive panels, and supports
Left/Right, Home and End. Set `aria-selected="true"` on the initial enabled tab
if it is not the first. Disabled tabs are skipped. Initialize only once per
element. The tab list needs an accessible label.

Use `<details class="nz-accordion"><summary>…</summary><div>…</div></details>`
for an accordion. A `.nz-dropdown` is also a native `<details>` disclosure with
a `<summary>` and a `.nz-dropdown-panel` containing ordinary links or buttons.
It is not an ARIA menu: use normal Tab navigation, not menu arrow-key behavior.
Call `initializeDropdown(details)` once to close it on Escape or an outside
click. The summary remains available without JavaScript.
Selecting an enabled action also closes the disclosure.

### Tables, pagination and tooltips

Wrap a `.nz-table` in a focusable `.nz-table-container` with `role="region"` and
an accessible label for keyboard scrolling, name the table with a `caption`
or `aria-label`, and identify
header cells with `scope`. Add `.nz-table-compact` for denser rows and
`.nz-table-sticky` to keep column headings visible when the container has a
constrained height. Use `.nz-table-align-end` on numeric cells and
`.nz-table-group` on group rows. Table styles are included by `components.css`;
`tables.css` is also available separately when only tables are needed.
Applications decide the container's height and column widths.
Use `.nz-pagination` on a
labelled `<nav>`, links for actual page URLs, and `aria-current="page"` for the
current page. Applications are responsible for fetching and rendering data.

Sorting and filtering are opt-in. Add `data-sortable` to enable buttons on
column headers, and/or `data-filterable` to add a labelled search field that
matches text across the table's rows. `components.js` automatically initializes
opted-in tables already in the document when it loads:

```html
<table id="projects" class="nz-table" data-sortable data-filterable>
  <thead>
    <tr><th scope="col">Project</th><th scope="col" data-sort-type="number">Hours</th></tr>
  </thead>
  <tbody>
    <tr><td>Design system</td><td>12</td></tr>
    <tr><td>Documentation</td><td>4</td></tr>
  </tbody>
</table>
```

Sorting uses a locale-aware comparison by default; add
`data-sort-type="number"` to a `scope="col"` header when its cells contain
plain numbers. If neither opt-in attribute is present, the table is unchanged.
For tables added after `components.js` has initialized, call
`window.nicolabzComponents.initializeTable(table)` after inserting them.

For a tooltip, use a focusable trigger with `aria-describedby` referencing a
unique `.nz-tooltip-text` element with `role="tooltip"`, inside `.nz-tooltip`.
Call `initializeTooltip(container)` once to support dismissal with Escape.
Keep tooltip content short and non-interactive; essential information should
not be available only on hover. The tooltip also appears on keyboard focus and
can be toggled by activating the trigger.

## Development

Node.js 18+ is required. `lucide-static` is a development dependency used only
to generate the curated sprite and is not required by consuming applications.

```sh
npm install
npm run build          # Generate theme tokens and the Lucide sprite
npm run build:icons    # Regenerate the sprite and copy its license
npm run check          # Check generated assets without writing files
npm test               # Run the test suite
```

To add an icon, update a group in
[`tokens/icons.json`](../tokens/icons.json), then run
`npm run build:icons`. The generated `src/icons/icons.svg` and
`src/icons/LICENSE` must not be edited manually. Lucide attribution and license
terms are retained in the generated sprite and [`src/icons/LICENSE`](../src/icons/LICENSE).

## Limitations

Native select option menus and external SVG `<use>` references have browser and
deployment-specific behavior. Serve the sprite from the application's origin
and test in the target browsers. Dialogs require native `<dialog>` support.
Tooltips and dropdowns do not automatically reposition near viewport edges.
The gallery demonstrates local interactions
only; the design system does not provide application backends or
framework-specific components.
