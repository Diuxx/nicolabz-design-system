> **MANUAL EXECUTION ONLY**
>
> This document is a reusable prompt, not a permanent project rule.
> AI agents must not execute it unless explicitly requested by the user.

# Nicolabz PWA Integration

## Objective

Make the current web application installable as a Progressive Web App (PWA),
following the lightweight, standalone installation model used by Pécule.
Preserve existing functionality, architecture, design, storage and authentication.
Adapt the implementation to the project's actual frontend stack; do not
introduce a framework solely to add PWA support.

## 1. Inspect the project and references

- Reference: https://github.com/Diuxx/budget-nicolabz
- Read its current default branch, especially `src/manifest.json`,
  `src/assets/brand/`, `_includes/layouts/base.njk`, `eleventy.config.js`
  and `scripts/pwa.test.js`.
- Read the consuming project's AGENTS.md, build configuration, application
  shell, brand assets, routing, deployment/base path and storage mechanism.
- If the application uses the Nicolabz Design System, follow its application
  shell and theme rules: https://github.com/Diuxx/nicolabz-design-system.
- Identify any existing manifest or service worker. Extend the existing
  mechanism instead of creating duplicates.

Pécule's reference uses a web app manifest, separate PNG installation icons,
an Apple touch icon and a standalone display mode. At the inspected revision,
there is no service worker in the repository. Do not equate installability
with guaranteed offline operation.

## 2. Configure the application identity

- Add or update a valid web app manifest, served from the public build output.
- Define `id`, `name`, `short_name`, `description`, `lang`, `start_url`,
  `scope`, `display: "standalone"`, `background_color`, `theme_color`
  and `icons`.
- Keep the manifest ID stable across releases. Derive start URL and scope from
  the actual deployment base path; for a single root application, relative
  values as in Pécule are appropriate. Launch inside the app, not an external
  login page, and test subpath deployment where relevant.
- Use the application's own name, logo and visual identity, not Pécule's branding
  or unchanged example colors. Use the existing design tokens as the source
  for compatible manifest/theme metadata colors.
- Supply actual 192x192 and 512x512 PNG icons with purpose `any`, plus a
  separate 512x512 maskable PNG with purpose `maskable`. Keep essential
  artwork inside the maskable safe zone. Reuse an existing brand SVG when
  suitable; do not stretch a favicon or simply rename an SVG to PNG.
- Retain the browser favicon.

## 3. Integrate with the frontend and build

- Link the manifest and Apple touch icon from the shared document head.
  Set a meaningful `theme-color` meta tag and responsive viewport.
- Preserve light/dark theme behavior and viewport safe-area handling,
  including the bottom navigation where it is used.
- Configure the project's build or static assets pipeline so manifest and
  icons are served at the declared URLs (with correct content types).
  For Eleventy, use passthrough copying as in Pécule. For another framework,
  use its existing public/static asset mechanism.
- Support HTTPS in production and localhost in development. Verify routing
  and reload behavior inside the installed app.
- If an install control is useful, keep it in the settings menu. Show a
  native install action only when supported and available, and provide
  platform-appropriate instructions otherwise. Do not force installation,
  promise a browser-specific installation prompt on every platform, or
  duplicate navigation.

## 4. Offline and update policy

Default: installable standalone application, like Pécule. Retain the existing
local persistence strategy. Do not promise offline launch or implement an
offline caching strategy unless the user explicitly requires it or the
application already has one.

If offline operation is requested:
- Agree on what must work offline: opening the shell, reading local data,
  editing locally, and/or deferred synchronization.
- Implement or extend a single scoped service worker using the stack's
  existing tooling. Cache only the public app shell and static assets needed
  by that offline workflow; version caches and invalidate only this app's
  own caches, including during updates.
- Never cache authentication callbacks, session responses, credentials,
  private API responses, Google Drive sync responses, or mutation requests.
  External login/sync remains network-only. Use an explicit offline fallback
  instead of returning a cached authenticated response.
- Do not silently discard unsaved data or reload during an edit. Surface
  updates and offer a safe reload when appropriate. Keep local drafts and
  offline sync decisions separate from service worker caches.
- Reconcile local changes safely after reconnection; never silently overwrite
  remote data. If identity integration is requested, follow
  `prompts/integrate-google-identity.md`.

## 5. Verify

Run the project's existing build and relevant tests. Check:
- The built manifest is valid, fetchable and has the intended launch scope.
- Icon paths, PNG dimensions, maskable artwork and shared head links are valid.
- Installation/launch in standalone mode where supported, mobile layout,
  safe-area spacing, navigation, theme and existing persistence.
- Authentication redirects still return to the correct application.
- If offline support was implemented, test first/repeat visits, offline
  restart, reconnect, cache updates, and prevention of caching private data.
- Browser/device-specific behavior not tested must be identified, not claimed.

## 6. Deliver

Document the integration, asset locations, build/deployment instructions,
and exact supported offline capabilities in the project's usage documentation.
Report the changed files, implemented behavior, test results and limitations.
Keep application-specific choices local and do not modify the reference or
shared design system without explicit permission.
