# Technical Summary

Nicolabz Design System is a static, framework-independent design system with
shared design tokens, CSS components, light and dark themes, and an interactive
component gallery.

## Architecture

- `tokens/themes/*.json` hold every color, one file per theme with light and dark
  modes. `tokens/palette.json` names the default theme and holds radii, spacing,
  controls and stacking order. `scripts/build-tokens.js` generates
  `src/styles/theme.css` (default) and `src/styles/themes/*.css` (opt-in through
  `data-palette` on the root element).
- `tokens/icons.json` groups the curated icon names; `scripts/build-icons.js`
  validates them and builds an SVG sprite using the `lucide-static`
  development dependency. It also copies
  Lucide's license into `src/icons/`; consumers need only serve the generated
  sprite and load `src/styles/icons.css`.
- `tokens/components.json` catalogs public components and variants implemented
  in the shared stylesheets.
- `src/styles/tables.css` provides table styles separately and is imported by
  `components.css` for the complete component bundle.
- `src/styles/layout.css` provides the opt-in application shell and page patterns inspired by Pécule.
- `src/styles/workspace.css` provides the opt-in full-screen workspace taken from Cortex;
  `demo/workspace.html` and `demo/sign-in.html` show it. Cortex is the visual reference:
  when both differ, align this repository with it.
- `src/styles/fonts.css` and `src/fonts/` provide the optional Hanken Grotesk files.
- `src/select-menu.js` exposes `window.nicolabzSelectMenu`, a searchable list over native selects.
- `demo/app-shell.html` and `demo/page-patterns.html` show canonical layouts using shared CSS, icons and helpers.
- `demo/examples/` holds five example interfaces, each with its own HTML, CSS and script. `examples.js`
  builds their shared menu; list a new page there and in the "EXEMPLES" group of `demo/index.html`.
- `src/theme.js` applies the selected color theme and light or dark mode, tracks system preferences, and
  exposes `window.nicolabzTheme`, including an accessible toggle initializer.
- `src/components.js` exposes optional dependency-free helpers for tabs,
  actionable toasts, tooltips, dropdown disclosures, floating cards, trees and history
  rows. It also holds `syncStates`, the shared wording of account and synchronization states.
- `src/controls.js` exposes `window.nicolabzControls` for explicitly mounted
  steppers, comboboxes, drop zones and image pickers. Each returns a destroy
  method to release event listeners and local previews.
- `src/month-picker.js` exposes `window.nicolabzMonthPicker` for ISO month
  navigation and emits `nz-month-change`.
- `src/styles/motion.css` and `src/motion.js` (`window.nicolabzMotion`) provide
  opt-in animations driven by the `motion` tokens; `demo/animations.html` shows them.
- `src/illustrations/landscape.svg` is the scene card artwork. It is referenced with
  `<use>` so it inherits theme colors, and a CSS mask blends it into the card; `--color-scene-*`, `--color-level-*` and
  `--color-data*` tokens color scenes, levels and data series.
- `demo/index.html` and `demo/demo.css` organize the gallery. Templates provide
  both previews and copyable examples; `demo/gallery.js` renders them on both
  gallery pages; `demo/demo.js` and `demo/animations.js` handle local interactions.
- `npm run build` generates both theme tokens and the icon sprite. `npm run
  check` checks generated assets, and the Node test suite validates catalog,
  sprite, and demo consistency.

## Conventions

- New public CSS selectors use the `nz-` prefix; legacy unprefixed selectors
  remain compatibility aliases.
- `typography.css` is optional and is enabled with `class="nz-base"` on
  `<body>`.
- Keep generated files synchronized with their sources; do not edit
  `theme.css` or `icons.svg` manually.
- Keep shared styles, the component catalog, and the gallery synchronized.
