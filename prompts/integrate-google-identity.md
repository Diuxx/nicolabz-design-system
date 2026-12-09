> **MANUAL EXECUTION ONLY**
>
> This document is a reusable prompt, not a permanent project rule.
> AI agents must not execute it unless explicitly requested by the user.

# Nicolabz Google Identity and Drive Integration

## Objective

Integrate Google login through the existing central Nicolabz Identity Node.js
API, with optional versioned JSON synchronization to the signed-in user's
Google Drive. Preserve the target application's architecture, existing local
storage, business behavior and Nicolabz Design System.

Do not create a second OAuth backend, browser Google SDK integration or
separate token management system.

## 1. Inspect the authoritative references

- Identity service: https://github.com/Diuxx/nodjs-google-auth
  (read its current `docs/USAGE.md`, `.env.example`, relevant HTTP/sync
  implementation and client examples).
- Pécule: https://github.com/Diuxx/budget-nicolabz
  (read `src/scripts/config/identity.js`,
  `src/scripts/services/identity-api.js`,
  `src/scripts/services/identity-sync.js`, `src/scripts/core/sync-plan.js`,
  and the identity controller/profile and local storage).
- Inspect the consuming project's AGENTS.md, existing persistence,
  data validation/schema, application shell, routing and deployment.
- Verify the API version and deployed capabilities before implementation.
  The API contract is authoritative; never invent endpoints or assume that
  a newly implemented server feature is already deployed.

## 2. Required integration choices

Before coding, establish the app ID, frontend origin(s), identity API base URL,
and exactly ONE of these modes. If the user has not specified the mode and
the project does not already establish it unambiguously, ask for that choice.

| Mode | Behavior | Server configuration |
| --- | --- | --- |
| AUTH_ONLY | Google sign-in, no Drive sync | `requiresDrive: false`, `multiple: false` |
| SINGLE_FILE | One saved JSON workspace per Google account and application | `multiple: false`; choose Drive consent policy below |
| MULTI_FILE | Several independently saved named JSON workspaces per Google account and application | `multiple: true`; choose Drive consent policy below |

A workspace/data file is not an authentication session. Multi-file mode
does not mean multiple Google accounts or multiple browser sessions. Each
signed-in account has its own data.

For either sync mode, separately establish whether Drive consent is:
- REQUIRED: set `requiresDrive: true` so Drive permission is requested at login.
- OPTIONAL: set `requiresDrive: false` and offer the existing separate Drive
  consent flow after sign-in. Identity-only login remains possible.

Use a unique, stable app ID; preserve any existing namespace and file names.
Use the known production service URL `https://auth.nicolabz.dev` only if
confirmed for the deployment; Pécule uses `http://localhost:3000` locally.
Keep client configuration public and environment-specific.

Example server configuration (illustrative, replace with actual values):

```dotenv
CLIENT_APPS_JSON=[{"id":"my-app","origins":["https://my-app.nicolabz.dev","http://localhost:4173"],"requiresDrive":true,"multiple":false}]
```

This allowlist belongs on the Node.js service. Preserve all existing app
entries when adding one. Exact origins must match deployment; use HTTPS in
production and localhost consistently locally. The API uses cookie sessions
with SameSite=Lax; keep frontend and API on the same site, and verify CORS
with credentials. Do not weaken cookie or origin protections to fix a
deployment problem. Do not modify or redeploy the shared service without
authorization; document the required server-side registration if missing.

## 3. Implement a small reusable identity client

Reuse existing project abstractions. Separate public configuration,
HTTP client, session state, synchronization logic, local persistence, and
UI. Use dependency injection or the framework's existing mechanisms where
useful. Avoid unnecessary abstractions and dependencies.

Start login by redirecting the browser to the central service:
- `GET /auth/google/start?app=<appId>&return_to=<absolute URL>`.
- `GET /auth/drive/start?app=<appId>&return_to=<absolute URL>` for consent or
  reauthorization when needed.

Build URLs with a URL API and encode query parameters. The return URL must
belong to a registered application origin. The central server handles OAuth
callbacks, consent, refresh tokens and encrypted credential persistence.

Use the documented API routes:
- `GET /api/session`: inspect `authenticated`, `user` (id, name, email,
  picture) and `driveConnected`. An anonymous response is valid.
- `POST /api/logout`: end the current server session.
- `POST /api/drive/disconnect`: disconnect Drive only; this does not delete
  saved files. Clearly distinguish it from signing out. This credential is
  shared by the central service, so disconnect can affect other applications.

Use `credentials: 'include'` and `cache: 'no-store'` for browser API
requests; use JSON content type for JSON bodies. Handle non-JSON, aborted
and failed responses explicitly. A return query such as `auth=connected`
is not proof of authentication: reload the session from the API.

Never put OAuth secrets, access/refresh tokens, encryption keys or a
fabricated client session into frontend code, localStorage or logs. Do not
trust localStorage as authentication or authorization. Server-side protected
application functionality, if any, must enforce its own verified authorization;
a visible frontend login state is not a security boundary.

## 4. Store and synchronize application data

When sync is enabled, use the existing server's private Google Drive
`appDataFolder`, not the visible My Drive demo endpoint. Do not send Drive
IDs or Google tokens from the browser. The service owns the file namespace
and authorization.

Keep local data and schema validation. Use explicit, versioned JSON
serialization and validated imports. Choose localStorage or IndexedDB
according to existing size/architecture; do not migrate storage without
need. Keep authentication distinct from stored business data.

Use separate local keys or records for app ID, stable authenticated user ID,
and workspace identity. Keep anonymous/local drafts separate from connected
accounts. Never upload a guest draft or another account's data automatically;
ask before adopting a draft. Do not rely on email as the stable account ID.
On account or workspace change, guard against late responses writing into
the newly selected context. Explain that local data can persist on a shared
device; provide an appropriate confirmed local-data removal action if needed.

### SINGLE_FILE

- `GET /api/sync/:appId` returns the single document, including `version`,
  `updatedAt`, `data`; absent data is `version: 0, data: null`.
- `PUT /api/sync/:appId` sends `{"version": N, "data": {...}}`.
  Use version 0 for creation and the latest returned version for updates.
- Keep one active saved workspace; there is no file selector, creation
  list, rename or delete-file UI. Do not invent a single-file delete route.
- If no remote document exists, ask before uploading existing local data.

### MULTI_FILE

Use a workspace selector showing named documents for the connected account.
Provide create/open/rename/delete actions if requested by the application;
do not add account switching merely because there are multiple data files.

| Method | Route | Request / purpose |
| --- | --- | --- |
| GET | `/api/sync/:appId/files` | List named JSON files |
| GET | `/api/sync/:appId/files/:name` | Open one file; 404 if absent |
| PUT | `/api/sync/:appId/files/:name` | Create or save with `{version,data}` (0 for creation) |
| PATCH | `/api/sync/:appId/files/:name` | Rename with `{version,name}` |
| DELETE | `/api/sync/:appId/files/:name?version=N` | Permanent deletion; confirm and offer backup |

Validate the server filename rule: ASCII alphanumeric first character,
remaining base name ASCII alphanumeric, underscore or hyphen, base length
1–96, lowercase `.json` extension; names are case-sensitive. Encode path
segments. Treat the displayed workspace name and API filename as distinct
where necessary. Named responses include `name`, `version`, `updatedAt`
and `data`. Rename/delete require version >= 1. Update active selection
and local metadata only after the server confirms the operation.

Handle file name conflicts, unavailable files, and switching with unsaved
changes. Confirm permanent deletion; retain/export a backup when appropriate.
Never overwrite an existing workspace to create a new one. Do not
automatically migrate the legacy single document: enabling multiple mode
does not move the single document. If migrating, explicitly copy it to a
new named file, verify the result, and preserve the original unless the
user separately authorizes cleanup.

### Conflict and retry behavior (both sync modes)

Use Pécule's version-and-digest approach as a reference:
- Maintain a last-synced anchor per app, user and workspace (remote version,
  normalized data digest, timestamp).
- Read the remote document first; normalize and validate both versions.
  If identical, record the confirmed anchor without needless writes.
- If only local changed, write with the version just read; if only remote
  changed, safely persist remote locally. With no valid anchor and different
  nonempty data, both sides changed, or ambiguous state, present a conflict
  choice: retain local, retain remote, or cancel. Explain which will be
  replaced and offer JSON backup. Never silently merge or overwrite.
- Protect pending edits and serialize saves per workspace. Recheck active
  account/workspace and whether local data changed while a request was in
  flight. Update anchor only after confirmed remote save or completed local
  persistence. Keep local data on failed operations.
- HTTP 409 `SYNC_CONFLICT`: re-read and reconcile; do not blindly retry
  with a new version. For a timeout/lost response, read before retrying,
  creating or reusing a name because the original operation may have applied.
  Version numbers are not a permanent file identity after deletion/recreation.
- Handle 401 (expired session), 403 (origin/multi mode forbidden), 404
  (missing app/file), Drive reconnection/denial and duplicate-file errors,
  413 (payload too large), and provider/network failures. The current API
  has a 1 MiB request-body limit; verify the deployed limit and fail clearly
  rather than silently truncating data.
- Do not assume login itself syncs data. Choose explicit manual sync by
  default; automatic synchronization must be an explicit application choice
  with safeguards for pending/offline edits and conflicts.

## 5. Integrate the UI

Follow the Nicolabz Design System and application shell. Keep profile/settings
as the final top-right control and theme switching immediately to its left.
Use existing components, not a second application shell.

- Signed out: account menu with a clear Google sign-in action.
- Signed in: avatar/name/account, session logout and (if sync enabled)
  Drive authorization/reconnect, sync status, actions and last confirmed sync.
- AUTH_ONLY: no Drive controls.
- SINGLE_FILE: save/load/sync the one workspace, without a workspace picker.
- MULTI_FILE: active workspace name and accessible workspace selector,
  create/open/rename/delete only when supported.
- Show meaningful loading, success, unsynced, offline, error and
  conflict states; do not use color alone. Offer visible confirmation
  for destructive operations and preserve keyboard/mobile usability.
- External login and Drive/network endpoints must never be cached by a PWA
  service worker. Local drafts can remain available according to the agreed
  offline policy, without pretending a session has been revalidated offline.

## 6. Verify and deliver

Use meaningful tests for the application's supported modes. At minimum verify:
- Anonymous, authenticated, expired/refused session, logout, consent status.
- Single file: empty state, initial save, reload, update, conflict.
- Multi file (only if selected): listing, switching, creating, rename,
  duplicate name, deletion confirmation and account/file isolation.
- Failed, stale or timed-out saves, offline/local edits and reconnect,
  import validation, pending edits during account/workspace switching.
- API contract, exact origins and configuration, no secrets exposed;
  ensure unauthorized requests do not access other accounts' data.
- Mobile and desktop profile/settings UI, both themes, and PWA redirects
  where applicable.

Run existing build and tests. Mock external calls for repeatable tests and
report any live Google sign-in or deployment checks that remain unverified.

Deliver a summary of the selected mode and Drive consent policy, target app
ID/origins/API URL, server registration required, local-data/sync strategy,
modified files, test results, and remaining limitations. Update the project's
usage documentation and avoid modifying the central service, reference app
or design system without user authorization.
