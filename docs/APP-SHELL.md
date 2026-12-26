# Application Shell

The application shell structure is inspired by [Pécule](https://github.com/Diuxx/budget-nicolabz), not its budget-specific features or legacy CSS. Use the framework-independent implementation in `src/styles/layout.css` and the working reference in [demo/app-shell.html](../demo/app-shell.html). Its colors, shapes and type follow Cortex, as described in [DESIGN.md](DESIGN.md). This is the default for Nicolabz web applications whose pages scroll; documented application-specific exceptions are allowed where the workflow requires them. For a full-screen application, see [Workspace](#workspace) below.

## Composition

The outer `.nz-app-shell` owns the page background and optional decorative layer. Its direct header, main and footer children share one centered, fluid frame. Use semantic HTML and keep the same header across all authenticated views.

| Region | Required placement and appearance |
| --- | --- |
| Header | Top, transparent, no full-width colored bar or permanent sidebar. Align with the content. Minimum height 56px. |
| Brand | Left; 34px square mark with the `--radius-md` corner; name 20px, weight 750. Links to the application home. |
| Primary navigation | Desktop: center region between brand and actions; one dark borderless capsule (`--color-nav`), `--radius-xl` corners, 5px internal spacing, 40px minimum link height, 15px labels. Tablet: dedicated line. Mobile: fixed bottom bar with icons above visible labels. |
| Active link | Use `aria-current="page"`; `--color-nav-active` background with `--color-nav-active-text`. Other links are transparent with `--color-nav-text` and a light hover tint. |
| Global actions | Right; optional status first, theme switch immediately to the left of the final settings/profile trigger. |
| Profile/settings | Final circular control; settings icon when there is no identity, avatar otherwise. Open a trailing-edge aligned native dropdown with an 8px gap. Put settings and account actions inside; keep domain navigation in the central capsule. |
| Main | Below header; one page heading and optional description, contextual actions on the right. |
| Footer | Low-emphasis metadata and useful links, aligned with the frame. |

The actual Pécule header includes a synchronization status between its theme switch and avatar, and a central Settings entry. The standard intentionally moves the optional status before the switch and Settings into the right-hand dropdown, so the final two controls always stay adjacent.

## Dimensions and responsive behavior

- Shared frame: 1240px maximum width, fluid 100% width, centered with horizontal padding `clamp(12px, 1.8vw, 22px)`.
- Compact cards: 14px padding, `--radius-lg` corners and 10px grid gap, without border or shadow. Padding and gap are layout-specific; the shared base components and tokens remain unchanged.
- At 1200px and above the three header groups share a row. From 591px to 1199px, navigation moves to a dedicated line and scrolls horizontally when necessary; all navigation items remain reachable.
- At 740px and below, hide the visible theme label while preserving the accessible action name.
- At 590px and below, move the primary navigation to the bottom of the viewport as described below; optionally hide the redundant status indicator; essential status must still be available elsewhere. Do not hide the theme or settings controls.
- Coarse pointers use the shared 44px minimum touch target. The theme and circular settings trigger use the shared 40px control height otherwise.
- Use one main landmark, logical keyboard order, visible focus, semantic links, and a native details/summary disclosure. Set the current link on route change. Do not use ARIA menu roles for ordinary navigation links.

## Mobile bottom navigation

At 590px and below, the same `<nav class="nz-top-nav">` becomes a fixed, full-width bottom navigation bar. This layout is inspired by Batch & Co. The brand stays at the top left; the theme toggle and settings/profile remain at the top right in their usual order.

- Use the dark navigation tokens and a flat bar with square corners and no border. Its height is 64px plus the bottom device safe-area inset.
- Display a 20px shared icon above an always-visible 12px text label. Use a decorative `svg.nz-icon[aria-hidden="true"]` directly inside each `.nz-nav-link` and a short text label. Icons are hidden in the desktop/tablet capsule unless the navigation also has `.nz-top-nav-icons`. Existing text-only links still work.
- Distribute links across the width with a 5px gap between items and 5px padding at both horizontal edges, in addition to the device safe-area insets. Keep a minimum 64px width and 44px touch height per link. Aim for three to five primary destinations; allow horizontal scrolling if more links or longer labels are necessary. Never hide destinations or substitute an unlabeled icon.
- Keep the same route order and `aria-current="page"` for both layouts. The active link keeps its light background with a `--radius-md` corner. No duplicate navigation markup, breakpoint-dependent JavaScript or second menu is needed.
- The shell reserves bottom space for the full navigation height and sets document scroll padding, so the end of the page and footer remain reachable. Keep the shell in the normal document scroll flow; if the application has a separate scroll container, reserve the same clearance there as well. Use `viewport-fit=cover` in the viewport meta tag and respect the device safe areas.
- Check narrow screens, long pages, keyboard focus, both themes, and the settings disclosure. Do not move account or settings controls into the bottom bar.

## Workspace

Use `workspace.css` for a full-screen application where the document itself does not scroll. The reference is [demo/workspace.html](../demo/workspace.html); [demo/sign-in.html](../demo/sign-in.html) shows the page before it.

| Region | Required placement and appearance |
| --- | --- |
| Frame | `.nz-workspace` shows a 6px dark edge around `.nz-workspace-surface`, which has `--radius-xl` corners. |
| Global controls | `.nz-workspace-controls`, top right; theme switch, then settings or profile, as soft round buttons. |
| Navigation | `.nz-side-nav`, right edge below the controls; icons whose names unfold on hover or keyboard focus. Set `aria-current="page"`. |
| Pages | One `.nz-workspace-page` per view, each with its own scroll area. Hide the others with `hidden`. |
| Input | `.nz-dock`, bottom center, 720px maximum; related information on its left. |
| Side content | `.nz-side-panel` for a history on the left, without a surface when there is room. |

- At 740px and below, the navigation becomes a 60px bottom bar with a 12px name under each icon. Call `window.nicolabzComponents.trackKeyboard()` once so it gives way to the on-screen keyboard.
- At 900px and below, `.nz-columns` shows one column at a time.
- Do not combine both layouts on the same page.

## Decoration

Use `decorations.css` and the existing `.nz-spectrum` / `.nz-spectrum__shape` markup inside `.nz-app-decoration` (aria-hidden). The shell positions the shared decoration horizontally centered, 170px below the top, with a maximum size of 850px. All four radial gradients, opacity and blur come from the shared styling and theme tokens. The decoration is non-interactive, isolated behind content, and clipped independently of dropdowns. Do not duplicate per card.

## Theme and settings

Load `theme.js` once in the browser before paint. Use `window.nicolabzTheme.initializeToggle(button)` for the standard toggle, with `data-theme-label`, `data-theme-moon` and `data-theme-sun` child elements. Optional `data-theme-light-label` and `data-theme-dark-label` specify translated action labels. The helper updates the accessible name, visible label and icons, observes theme changes, and returns a cleanup function for component unmounting. Do not add a second theme manager or attach another click handler to the same toggle.

Use the existing `.nz-dropdown` and `.nz-dropdown-panel` for the settings disclosure, with `.nz-profile-menu` and `.nz-profile-trigger`. Initialize each disclosure once with `window.nicolabzComponents.initializeDropdown(details)` for Escape, selection and outside-click handling. Populate links and account operations from the consuming application; the design system does not provide authentication, synchronization or persistence beyond theme choice.

## Integration

Import theme, typography, components, icons, decorations and layout CSS in that order; load the optional scripts in the browser. Serve the curated SVG sprite locally. Use the `.nz-base` body class and copy the semantic structure of the [reference demo](../demo/app-shell.html), replacing only application identity, links, data and business actions. See [PAGE-PATTERNS.md](PAGE-PATTERNS.md) for content compositions.

Never copy Pécule's old unprefixed classes, hardcoded colors, CSS cascade overrides or Web Awesome dependency just to reproduce its look.
