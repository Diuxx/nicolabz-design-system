# Project — Nicolabz Design System

## 1. Overview

Nicolabz Design System is a lightweight, framework-agnostic design system providing reusable themes, styles, and components across multiple applications.

Its visual identity follows **Cortex**, which is the visual reference: soft borderless surfaces, rounded controls and the Hanken Grotesk typeface. When both differ, align this repository with Cortex.

The goal is to ensure visual consistency, simplicity, accessibility, and maintainability without introducing unnecessary dependencies.

## 2. Architecture

The project is organized around centralized design tokens and reusable styles.

- `tokens/themes/*.json` — Single source of truth for colors, one file per theme with light and dark modes.
- `tokens/palette.json` — Default theme and single source of truth for the other design tokens.
- `scripts/build-tokens.js` — Generates CSS variables from the token definitions.
- `src/styles/theme.css` and `src/styles/themes/*.css` — Generated CSS variables. Never edit manually.
- `src/styles/components.css` — Shared component styles.
- `src/styles/typography.css` — Typography definitions.
- `src/styles/fonts.css` and `src/fonts/` — Optional Hanken Grotesk files.
- `src/styles/layout.css` — Opt-in Pécule-inspired shell and page compositions.
- `src/styles/workspace.css` — Opt-in full-screen workspace from Cortex.
- `docs/APP-SHELL.md` and `docs/PAGE-PATTERNS.md` — Canonical application layout and page composition rules.
- `src/theme.js` — Color theme and light or dark mode management.
- `src/components.js`, `src/controls.js`, `src/select-menu.js` — Optional interactive helpers.
- `docs/DESIGN.md` — Visual identity and design guidelines.
- `docs/RESUME.md` — Concise architectural summary.

## 3. Design Guidelines

For any interface creation or modification:

- Read and follow [DESIGN.md](DESIGN.md).
- Follow [APP-SHELL.md](APP-SHELL.md) and [PAGE-PATTERNS.md](PAGE-PATTERNS.md) for application interfaces.
- Preserve the visual identity shared with Cortex.
- Support both light and dark themes.
- Reuse existing design tokens, components, and styles.
- Prefer simple, accessible, and responsive interfaces.
- Do not introduce new visual styles or UI dependencies without clear justification.
- Follow existing project conventions and architecture.

### CSS Class Naming — Mandatory

- All new public CSS classes **MUST use the `nz-` prefix**. This applies to components, variants, states, and reusable decorations.
- Always use prefixed classes in new HTML, components, templates, and documentation examples.
- Existing unprefixed classes are deprecated compatibility aliases. Preserve them for existing consumers, but never use them in new development.
- Demo-specific layout classes, such as `.gallery-shell`, are exempt because they are not part of the public design system API.
- Existing design tokens (`--color-*`, `--space-*`, `--radius-*`) retain their current naming conventions.
- When adding or changing a public component, keep the relevant stylesheet, `tokens/components.json`, the relevant demo, documentation, and tests synchronized.

**Examples**

| Deprecated | Required |
|---|---|
| `.button` | `.nz-button` |
| `.button-primary` | `.nz-button-primary` |
| `.panel` | `.nz-panel` |
| `.form-panel` | `.nz-form-panel` |
| `.spectrum-art` | `.nz-spectrum` |

## 4. Design Tokens

`tokens/palette.json` and `tokens/themes/*.json` are the **single source of truth** for design values.

- Never duplicate existing colors or design tokens.
- Never hardcode values when an appropriate token exists.
- Never override global design tokens locally in consuming applications.
- Modify `tokens/themes/*.json` to change colors and `tokens/palette.json` to change other global values.
- Run `npm run build` to regenerate the theme stylesheets.
- Never manually edit generated files.
- Keep light and dark themes consistent.

Documentation should reference design tokens rather than duplicate their values.

## 5. Design System Integration

- Reuse existing styles and components before creating new ones.
- Keep application-specific business styles within their respective applications.
- Make global design system changes only in the `nicolabz-design-system` repository.
- Preserve compatibility with existing applications.
- Avoid unnecessary dependencies and framework-specific implementations.
- Follow [integrate-design-system.md](../prompts/integrate-design-system.md) when integrating the design system into another project.

## 6. Development Guidelines

- Follow the general programming principles defined in `AGENTS.md`.
- Keep changes focused, simple, and maintainable.
- Preserve existing behavior unless explicitly requested otherwise.
- Update `docs/RESUME.md` when meaningful architectural changes occur.
- Use the project's existing build and testing commands to verify relevant changes.
- Do not modify generated files or unrelated documentation.


## Component Catalog

The design system maintains a centralized component catalog:

- `tokens/components.json` — Inventory of available UI components.
- `src/styles/components.css` and referenced stylesheets — Actual component implementations (layout entries specify their source).

### Rules

- Read `tokens/components.json` before creating UI components.
- Reuse existing components and variants whenever possible.
- Inspect the referenced CSS implementation before using a component.
- Never invent component variants that are not implemented.
- Keep the catalog synchronized with actual CSS implementations.
- Update the catalog when components or variants are added, changed, or removed.
- Do not duplicate existing components.
- Keep application-specific components outside the shared design system.


## Demo Maintenance

`demo/index.html` is the component reference showcase; `demo/app-shell.html` and `demo/page-patterns.html` demonstrate application composition; `demo/workspace.html` and `demo/sign-in.html` demonstrate the full-screen workspace; `demo/animations.html` demonstrates motion.

It must accurately reflect the current components, themes, and supported behaviors.

### Rules

- Update the relevant gallery or layout demo whenever a change affects the design system's visual appearance, components, variants, or interactions.
- Demonstrate new components and variants when they are introduced.
- Update or remove examples when components are modified or deprecated.
- Ensure all examples use existing design tokens and component styles.
- Keep light and dark theme demonstrations functional.
- Reuse the actual design system assets instead of duplicating their styles.
- Keep the demo simple, readable, and independent of unnecessary dependencies.
- Do not modify the demo for changes that have no visible or behavioral impact.

### Verification

After relevant changes:

1. Regenerate assets using `npm run build` when required.
2. Verify that the demo references the current styles and scripts.
3. Check that affected components and interactions are represented correctly.
4. Verify that both light and dark themes remain consistent.
5. Report any checks that could not be performed.

