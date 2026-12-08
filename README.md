# Concept

A collection of tools for a Discord community. Sign in with Discord to create content and collaborate; public tierlists remain available to guests.

## Routes

- `/dashboard` — community voice activity and member ranking (sign-in required to view statistics).
- `/tierlists` — public tierlists, most recently updated first.
- `/tierlists/new` — create a tierlist (sign-in required).
- `/tierlists/[id]` — view a tierlist or enter edit mode when authorized.
- `/login` — Discord sign-in.
- `/wheel` — public custom wheel; importing Discord voice-channel members requires an approved signed-in account.

Previous `/dashboard/new` and `/dashboard/[id]` links redirect to their `/tierlists` equivalents.

## Adding another tool

New features require an approved `user` or `admin` by default, using `getApprovedSession` on the server. Login alone is not sufficient for guests. Make a route or API public only when explicitly requested; tierlist browsing/image viewing and the custom wheel are existing public exceptions. Discord voice-member import stays protected.

1. Add its pages under `app/(workspace)/<tool>/`. The route group provides the shared sidebar, header, and account controls without adding a URL segment.
2. Register the tool's title, description, route, and Lucide icon in `lib/tools.ts`. The sidebar and active section header use this registry.
3. Keep feature components in `components/<tool>/` and server/data logic in `lib/<tool>/`. Reserve `components/shell/` for the shared layout and `components/ui/` for shadcn primitives.
4. Add page metadata. Titles inherit the `%s | Concept` template.

## Tierlists

Authors, approved editors, and admins can upload images, rank them with drag and drop, and customize tier labels, colors, and order. Select an image to rename, remove, or move it with the tier menu. Click **Save changes** to publish edits.

Tierlists support up to 100 images and 15 tiers. PNG, JPEG, and WebP files are limited to 5 MB each and converted to WebP thumbnails stored in PostgreSQL.

Approved users can request edit access. The three-dot tierlist menu provides **Edit**, **Access**, and **Delete**; Access and Delete are limited to owners and admins. Deletion requires confirmation. In edit mode, Add tier is embedded at the bottom of the tier rows, and access/deletion remain available from the header menu.

Saved boards and permissions refresh every five seconds while the page is visible. Independent changes merge on save; conflicts keep the local draft intact. **Discard edits and load latest** replaces the draft with the latest saved version. Unsaved movements are not broadcast live.

## Database and verification

Configure `DATABASE_URL`, the Better Auth secret and URL, and Discord OAuth credentials in `.env`. Existing Better Auth tables must be migrated before applying application migrations with `npm run db:migrate`.

Database connections normalize legacy `sslmode=prefer`, `require`, and `verify-ca` aliases to explicit `verify-full`, preserving node-postgres's current certificate verification. Explicit SSL settings and opt-in libpq compatibility are preserved.

- `npm test` — board, image processing, merge, and database URL checks.
- `npm run test:db` — database permissions, collaboration, and ordering checks; all fixture records are rolled back.
- `npm run lint` — ESLint.
- `npm run build` — production build.

Node.js 22.18+ is required for the native TypeScript test runner. The project owner starts the development server.

## User administration

Active administrators can open `/admin/users` from **Administration → User management**. The page supports paginated name/email search, role changes, bans/unbans, session revocation, and permanent account deletion. Account deletion also removes the user's owned tierlists and images. No local-password or account-creation flow is exposed; users continue to register through Discord.

New Discord accounts receive the `guest` role. In User management, select **Approve user** to grant the `user` role, or **Revoke approval** to return an account to guest access. Existing accounts keep their access. Guests can sign in and view public content, but cannot read voice statistics, create/edit/delete tierlists, upload images, or request/manage collaboration. Server entry points re-read the authoritative session; write statements also recheck current approval, including for owners and previously approved editors. Approval changes apply to existing sessions without another login; the client refreshes session state every 30 seconds or on focus, and guests can use **Check access**.

## Platform configuration and Discord roles

Administrators can open `/admin/settings` to change the Discord server and add role rules. Each rule has a Discord role ID, badge label, automatic-approval switch, and sidebar-badge switch. The database migration seeds the existing server `605325191991656470` and VIP role `696045006062092388`, with automatic approval and the VIP badge enabled. Configuration reads and writes require an authoritative active admin; saves use version checks to prevent overwriting another admin's changes.

Role verification uses the user's Discord OAuth token with `guilds.members.read`, in addition to `identify` and `email`. Existing users must sign in again once to authorize this scope. Better Auth refreshes/decrypts provider tokens; no bot token is copied to the website, no privileged gateway intent is added, and provider credentials are never sent through the membership endpoint. Membership is checked before session creation and on protected requests, cached for five minutes (one minute for failed checks), and invalidated by configuration changes. Sidebar badges refresh periodically and on focus. Unavailable Discord checks fail closed for automatic approval and badges. Bans and explicit admin approval revocations take priority; removing a Discord role or rule removes its badge after refresh but does not revoke a previously granted ordinary user role.

This is one configurable community per deployment, not simultaneous multi-tenant hosting. Install the bot in the new server before changing it, and replace the role rules with that server's IDs. Historical voice data remains keyed to the original server. The bot reads the server from the database, checks for a change at each checkpoint, and restarts automatically to connect to the newly configured guild. The restricted bot login can read platform settings but cannot write them or access auth tables.

Every user-data query and management action checks an authoritative Better Auth session with cookie-cache bypass. A Better Auth before hook also checks direct admin API calls and rejects banned, non-admin, or impersonated sessions. The dashboard prevents self-demotion, self-ban, and self-deletion. Inputs are validated on the server, user DTOs contain no credentials or session tokens, and admin pages are request-rendered and excluded from search indexing.

`npm run test:db` includes real Better Auth API security tests using signed, temporary sessions. Fixture accounts and all changes are rolled back; existing accounts are not modified.

## Brand and Discord application assets

The canonical logo is `public/brand/concept-logo.svg`. A 1024×1024 PNG for the Discord Developer Portal is available at `public/brand/concept-logo.png`. Run `npm run brand:generate` after changing the SVG to regenerate the PNG and `app/icon.svg` favicon. App branding loads the SVG asset rather than embedding its markup.

## Public policies

`/privacy` and `/terms` are currently disabled. Their source is preserved as `page.tsx.disabled` in `app/(legal)/privacy/` and `app/(legal)/terms/`, and the login screen has no policy links. Rename them back to `page.tsx` and restore the login links to enable them again. Operator/contact details are centralized in `lib/site.ts`.

The policies describe Discord OAuth (`identify`, `email`, and `guilds.members.read`), voice connection statistics, public tierlists/images, collaboration, user administration, Vercel hosting, Neon storage, and data requests. Keep the notices aligned with the actual deployment when changing the service.

## Wheel

The public `/wheel` page accepts up to 100 entries, one per line. Each entry gets an equal-size slice and an equal chance, including repeated labels as separate entries. Spins use Web Crypto with rejection sampling to avoid modulo bias, then animate to an interior point of the selected slice. Reduced-motion preferences are respected. Entries cannot change during a spin, and navigation cancels an unfinished animation. Entries/results stay in the current browser UI and are not published or saved to the server.

Approved members can select **Voice channel**, refresh the occupied channel list, and choose **Use channel members**. The protected API rechecks Discord membership and channel visibility (including permission overwrites) before disclosing names. Empty channels, non-members, guests, signed-out requests, and stale/offline presence are excluded. Imported people remain fixed until explicitly re-imported or edited; live joins/leaves do not change a running wheel. Bot accounts and members excluded from tracking are omitted. Imported Discord entries/results are hidden if the account signs out, loses approval, or changes users.

The bot publishes a current presence snapshot on voice events and checkpoints, using its existing guild/voice-state intents. Snapshots contain occupied channels, participants, and the permission metadata needed for filtering; the API exposes only the caller's visible channels and their members. The bot uses its restricted database role; no bot credentials are needed on the website. `node --test tests/wheel.test.mjs` verifies unbiased selection, landing geometry, channel permissions, and presence shaping. The existing database security tests cover voice-import authorization and stale/hidden/empty-channel filtering.

## Voice activity

The overview replaces the old tool cards with a shadcn bar chart, a top-20 ranking, and community/personal statistics with Day (24 hours), Month (30 days), Year (365 days), and All time views. Tracked Discord IDs are joined to Better Auth's Discord accounts, using account names/avatars when linked and highlighting the signed-in user. The personal ranking remains available outside the top 20. Unregistered server members can be tracked but are not given empty website accounts.

The separate Docker bot runs on the existing SSH host, with no Render costs or inbound ports. See [bot/README.md](bot/README.md) for deployment, restart behavior, retention, and secret setup. The bot uses a restricted database login and only guild/voice-state intents. Apply migrations before deploying the website. Both the website and bot read the configured Discord server from `platform_settings`.

Verify session transitions and account matching using `node --env-file-if-exists=.env --test tests/voice.integration.test.mjs`. The test uses temporary tables and changes no real users or sessions.
