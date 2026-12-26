
## 2. Themes

The design system supports both light and dark themes.

[Cortex](https://github.com/Diuxx/cortex) is the visual reference. When Cortex and
this repository differ, align this repository with Cortex.

Colors are defined in [`tokens/themes/`](../tokens/themes), one file per theme.
[`tokens/palette.json`](../tokens/palette.json) names the default theme, `cortex`, and
defines the typeface, corner sizes, spacing, control heights, motion and stacking order.

These files are the single source of truth for design tokens.

### Shapes and type

- Hanken Grotesk, with system fonts as a fallback. No text below 12px.
- Surfaces separate through color, not borders: panels, dialogs and fields have no
  visible border at rest. A field shows one on focus or on error.
- Buttons, badges and filter chips are fully rounded. Icon-only buttons are circles.
- Other corners use `--radius-xs` for marks, `--radius-sm` for small blocks,
  `--radius-md` for fields, `--radius-lg` for cards and dialogs, and `--radius-xl` for
  page frames and docked bars. Do not use other sizes.
- Shadows are reserved for elements floating above the page.

### Light Mode

- Soft tinted page background with white surfaces.
- High-contrast typography.
- Dark primary buttons with light text, and tinted secondary buttons.
- Optional soft, blurred, multicolored organic background decoration.

Decorative elements must remain behind all content.

### Dark Mode

- Very dark tinted backgrounds.
- Subtle surface contrast.
- Soft, readable typography.
- Light, muted accents. Primary buttons are light with dark text.
- No prominent gradients or excessive visual effects.

### Rules

- Never duplicate color values in documentation.
- Always use existing semantic design tokens.
- Keep both themes visually consistent.
- Modify the theme file in `tokens/themes/` for color changes, then run `npm run build`.
- Never manually edit generated `src/styles/theme.css` or `src/styles/themes/*.css`.

## Spacing & Visual Rhythm

**Spacing is essential to visual consistency and readability.**

- Maintain balanced, natural spacing between all UI elements.
- Use existing `--space-*` tokens instead of arbitrary values.
- Keep related elements close together and separate distinct sections with more space.
- Preserve consistent alignment, padding, and gaps across components.
- Avoid cramped layouts, excessive whitespace, and uneven spacing.
- Keep form fields and labels visually grouped.
- Align action buttons horizontally with consistent gaps when space allows.
- Apply a clear visual hierarchy through spacing, not excessive borders.
- Adapt spacing responsively without compromising readability.

**Rule:** Every layout must feel visually balanced, breathable, and easy to scan. Review spacing and alignment before considering a component complete.

## Application composition

Two opt-in layouts are available:

- The application shell, for pages that scroll: a centered 1240px frame, transparent
  three-region header, dark capsule navigation, global theme and settings controls,
  and compact content panels. Its structure is based on Pécule.
- The workspace, for full-screen applications like Cortex: a dark outer frame, floating
  navigation on the right, controls at the top right and an input docked at the bottom.

Both turn the navigation into a bottom bar with icons and names on a phone. Follow [APP-SHELL.md](APP-SHELL.md)
and [PAGE-PATTERNS.md](PAGE-PATTERNS.md) for precise positioning, responsive
behavior, and composition. Reuse the provided layout implementation rather
than reinterpreting the identity.
