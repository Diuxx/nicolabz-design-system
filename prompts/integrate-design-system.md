> **MANUAL EXECUTION ONLY**
>
> This document is a reusable prompt, not a permanent project rule.
> AI agents must not execute it unless explicitly requested by the user.

# Nicolabz Design System Integration

**Repository:** https://github.com/Diuxx/nicolabz-design-system

## 1. Analyze

Before modifying the project:

- Identify the frontend stack, architecture, and styling conventions.
- Review the design system's `README.md`, `AGENTS.md`, `docs/PROJECT.md`, `docs/DESIGN.md`, `docs/USAGE.md`, `docs/APP-SHELL.md`, `docs/PAGE-PATTERNS.md`, `tokens/components.json`, `package.json`, and available CSS/JS resources.
- Inspect `demo/` for visual references.
- Verify the actual package name, exports, and available Git versions.
- Never invent components, tokens, or unsupported features.

## 2. Install Appropriately

Choose the simplest maintainable integration method:

- **Node.js application with frontend:** Prefer an npm dependency, installed from a registry or a pinned Git tag/commit.
- **Static HTML page:** Include local CSS/JS assets directly. Avoid unnecessary npm tooling.
- **Angular, React, Vue, or other frameworks:** Use the framework's existing dependency, build, and styling mechanisms.
- **Eleventy or static site generators:** Prefer npm when already available and use native asset-copying mechanisms.
- **SSR applications:** Load browser-dependent scripts only in the browser.

Avoid runtime dependencies on remote GitHub files, unnecessary copying, and duplicate styles.

Document installation and update procedures.

## 3. Reuse Components First

**Always prefer existing Nicolabz components over custom implementations.**

- Consult `tokens/components.json` before creating UI elements.
- Use public CSS classes prefixed with `nz-`.
- Never use deprecated, unprefixed aliases in new code.
- Reuse existing variants, states, typography, spacing, colors, and decorations.
- Do not invent public `nz-*` components or variants.
- Keep application-specific styles local.
- Use design tokens instead of hardcoded values.
- Use the shared `.nz-control-sm` (32px), `.nz-control-md` (40px, default),
  or `.nz-control-lg` (48px) modifier directly on buttons or icon buttons,
  or on single-line inputs and selects inside `.nz-form-panel`. Choose small for
  dense controls, medium for standard workflows, and large for prominent
  actions or inputs. Align related controls at the same size, preserve
  native states and allow the shared CSS to enforce a 44px minimum touch
  target on coarse pointers without shrinking large controls. Do not define
  custom control heights or apply these modifiers to textareas, radios or
  checkboxes.

- Prefer `.nz-button-ghost` for low-emphasis borderless actions, combined
  with the shared button and optional size/icon modifiers.
- Use `.nz-badge-warning`, `.nz-badge-error`, `.nz-badge-info` or
  `.nz-badge-success` for semantic statuses, with visible status text.
  Never substitute error colors for warning.
- Compose full-width actionable data rows using
  `.nz-button.nz-button-secondary.nz-list-row`. Use native disabled and
  `aria-pressed` for true toggles; keep selection visible and avoid nested
  interactive controls.
- Use `.nz-progress` on native progress for one determinate value, or
  `.nz-progress.nz-progress-dual` for actual versus forecast on one scale.
  Use the documented fill classes and custom properties, with synchronized
  accessible and visible values. Keep business-specific calculations local.

- Prefer `.nz-segmented-control` for small mutually exclusive view choices
  using native radios; use `.nz-calendar` and the optional `calendar.js`
  helper for week/month date selection. Preserve direct month/year jumps,
  Today, civil ISO dates, date bounds, keyboard access and touch targets.
  Keep date selection distinct from browsing and business persistence in
  the consuming application; do not reimplement the calendar.

If a required component is missing, compose existing components where possible.
Otherwise, implement it locally using existing tokens and application-specific
class names. Create or update `new-element.md` at the consuming project's root,
in English, recording each verified reusable gap: purpose, rationale, path,
reused components/tokens, variants/states, both themes, accessibility,
responsive behavior and proposed shared API. Preserve existing entries and
deduplicate. Do not modify the shared repository without explicit permission.

## 4. Migrate the UI

Use the layout stylesheet and the canonical Pécule-inspired application shell
and page patterns. Inspect `demo/app-shell.html` and `demo/page-patterns.html`.
Reuse the shared 1240px frame, transparent header, left brand, responsive
primary navigation and trailing global controls. Optional status comes first, then the
theme switch immediately to the left of the circular profile/settings trigger.
Keep settings in the right dropdown, not in the primary domain navigation.

**Mandatory responsive navigation:** use the same `.nz-top-nav` landmark and
route links throughout. At 1200px and above, keep the centered capsule; from
591px to 1199px, use its dedicated header line; at 590px and below, move the
navigation to the fixed, full-width bottom bar provided by `layout.css`.
Use a decorative shared icon above each short visible label on mobile,
preserve route order and `aria-current="page"`, and retain touch targets of
at least 44px. Keep the brand, theme and settings/profile in the header.
Keep a 5px gap between navigation items and 5px padding at both horizontal
edges, in addition to the device safe-area insets.
Prefer three to five primary routes; allow horizontal scrolling for overflow.
Do not duplicate the navigation or invent a mobile hamburger menu.
Use `viewport-fit=cover` and ensure bottom clearance for the bar and safe area,
including in any application-specific scrolling container.
Use the shared backdrop, compact panels and page header. Document justified
exceptions instead of inventing a different layout.

Apply the design system consistently:

- Light and dark color palettes.
- Buttons, forms, panels, badges, and navigation.
- Typography, spacing, borders, and radii.
- Focus, disabled, loading, and validation states.
- Responsive and accessible layouts.
- Optional Soft Spectrum decoration using `decorations.css`.

Preserve existing functionality, business logic, API contracts, and user workflows.

Do not rewrite the frontend or introduce unnecessary dependencies.

## 5. Theme Management

Reuse the existing theme mechanism:

- `data-theme="light|dark"` on `<html>`.
- System preference detection.
- Persistent user selection.
- Accessible theme toggle.
- Early initialization to minimize theme flashing.

Use `window.nicolabzTheme.initializeToggle(button)` for the canonical theme action and the existing dropdown helper for settings.

Avoid duplicate theme managers or multiple script initializations.

## 6. Validate

Verify:

- Successful asset imports and builds.
- Existing functionality and interactions.
- Light/dark themes.
- Responsive behavior, matching control sizes and minimum touch targets.
- Keyboard accessibility and contrast.
- Correct `nz-*` usage.
- CSS conflicts and duplication.
- Header placement, active navigation, right-aligned settings and page compositions.
- At 590px and below, verify the bottom navigation stays visible while scrolling, all routes remain reachable, and no final content or footer is obscured. Verify the tablet and desktop placements and both themes.
- Accurate root `new-element.md` entries for any genuine reusable gaps.
- Available automated tests.

Never claim checks were performed unless actually executed.

## 7. Required Final Report

After implementing the integration, provide:

1. **Integration:** Detected stack, installed design system version, integration method, modified files, and update command.
2. **Reused components:** List Nicolabz components integrated into the application.
3. **Validation:** Tests performed, results, and unverified areas.
4. **Missing components and limitations:** End with this table and ensure the verified gaps are also recorded in `new-element.md`.

| Missing component | Application need | Current workaround | Suggested addition | Priority |
|---|---|---|---|---|
| Example: Dialog | Confirmation | Existing local component | Add `nz-dialog` | Medium |

Include only verified gaps. If none exist, explicitly state that.

**Success criteria:** Preserve functionality, maximize design system reuse, follow framework conventions, minimize duplication, and document every remaining limitation.