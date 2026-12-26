# Page Patterns

Use the [application shell](APP-SHELL.md) for global navigation and the [page pattern demo](../demo/page-patterns.html) for working examples. These are compositions of existing components, not a separate theme or business framework. The [workspace demo](../demo/workspace.html) covers full-screen applications.

## Shared page structure

- Start with `.nz-page-header`, a single h1 and an optional concise description. Place contextual actions in `.nz-page-actions` to the right; allow them to wrap below the title.
- Use `.nz-view-toolbar` for search, filters and secondary list actions between heading and content. Do not duplicate the global navigation.
- Use `.nz-panel nz-panel-compact` for compact cards; `.nz-panel-header` aligns a leading icon, h2 and optional trailing action.
- Keep typography compact and readable: Hanken Grotesk with system fallback, 15px shell text, responsive 26–32px page title, 18px panel heading, 13px secondary labels. Use tabular numerals for data and metrics.
- Prefer existing tokens and components for all controls, colors, states and icons. Avoid decorative gradients or borders on cards and oversized whitespace.

## Dashboard

Use `.nz-kpi-grid` for up to four equal summary cards on desktop, each composed of `.nz-panel nz-panel-compact nz-kpi-card` with label, value and optional caption. Follow with `.nz-overview-grid` for two related panels; use a full-width panel for long content. On smaller screens KPI grids reduce from four to two below 1200px, then one at 590px; two-column overview panels stack at 880px.

## Data list

Place the primary create action near the title, then search/filter controls. Compose the existing named, focusable `.nz-table-container` and `.nz-table` (optionally compact, sticky, sortable or filterable). Use scoped column headers and right-aligned numeric values. Keep row actions predictable, with accessible icon names. Where needed, use the existing `.nz-pagination` with real page controls. Limit horizontal scrolling to the table; a genuinely wide data view may document a wider frame exception.

## Collections and detail

Use `.nz-collection-grid` for equal cards (three columns, two at 880px, one at 590px). Give cards a clear heading and concise information; use a real link or button only when it has a meaningful action. Detail pages use a page heading and panels, optionally a primary content and contextual panel pair.

## Settings and forms

For a list of settings, use `.nz-setting-card` with one `.nz-setting-row` per setting: name on the left, control on the right. Keep unsaved changes in view with `.nz-save-bar`.

Use `.nz-settings-grid` for primary settings and secondary tools (1.35:0.8 desktop; one column at 880px). Group settings by topic. Reuse `.nz-form-panel`, `.nz-field-label`, `.nz-choice`, native validation, and `.nz-dialog` for short editing flows. Place cancel before confirm in `.nz-dialog-actions`; confirm a deletion in a `.nz-dialog-small` with Cancel, then a `.nz-button-danger` action. Never remove accessible focus indication.

## Workspace pages

These compositions need `workspace.css` and the workspace layout from [APP-SHELL.md](APP-SHELL.md#workspace).

- **Discussion:** `.nz-chat` with `.nz-message` entries above a `.nz-dock`. Questions are bubbles on the right; replies are plain `.nz-prose` text with `.nz-citation` marks.
- **Search over a map or canvas:** `.nz-result-panel` on the left, `.nz-tool-rail` on the right, the search input in the dock.
- **Browse and read:** `.nz-columns` with a list, a detail and a reader. The selected row takes the color of the column it opens.
- **Multi-step job:** `.nz-thread` for the ordered passes, `.nz-tree` for the data to keep, `.nz-steps` and `.nz-log` for the run.
- **Sign-in:** `.nz-sign-in` with one centered `.nz-sign-in-card`.

## Empty, loading and error states

Use `.nz-panel nz-empty-state` centered in the content area (maximum 720px), with a decorative icon, direct heading, explanation and a single useful primary action when available. Distinguish empty data from loading, unavailable and error states. Reuse `.nz-loading`, `.nz-spinner`, `.nz-skeleton`, `.nz-alert` and toast helpers as appropriate. Do not fabricate status or use color as the only signal.

## Missing elements

Check `tokens/components.json` and its CSS sources before implementing a new element. Compose existing building blocks first. For a genuine missing reusable component, implement it locally with existing design tokens and application-local class names. Record the gap in `new-element.md` at the consuming project's root, in English: purpose, rationale, implementation path, reused components/tokens, variants and states, both themes, responsive/accessibility behavior and proposed shared API. Preserve existing entries and avoid duplicates. Do not modify the shared repository without explicit authorization. Business-only layouts do not require a shared component proposal.
