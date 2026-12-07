# Concept

A collection of tools for a Discord community. Sign in with Discord to create content and collaborate; public tierlists remain available to guests.

## Routes

- `/dashboard` — community voice activity and member ranking (sign-in required to view statistics).
- `/tierlists` — public tierlists, most recently updated first.
- `/tierlists/new` — create a tierlist (sign-in required).
- `/tierlists/[id]` — view a tierlist or enter edit mode when authorized.
- `/login` — Discord sign-in.

Previous `/dashboard/new` and `/dashboard/[id]` links redirect to their `/tierlists` equivalents.

## Adding another tool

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

Every user-data query and management action checks an authoritative Better Auth session with cookie-cache bypass. A Better Auth before hook also checks direct admin API calls and rejects banned, non-admin, or impersonated sessions. The dashboard prevents self-demotion, self-ban, and self-deletion. Inputs are validated on the server, user DTOs contain no credentials or session tokens, and admin pages are request-rendered and excluded from search indexing.

`npm run test:db` includes real Better Auth API security tests using signed, temporary sessions. Fixture accounts and all changes are rolled back; existing accounts are not modified.

## Brand and Discord application assets

The canonical logo is `public/brand/concept-logo.svg`. A 1024×1024 PNG for the Discord Developer Portal is available at `public/brand/concept-logo.png`. Run `npm run brand:generate` after changing the SVG to regenerate the PNG and `app/icon.svg` favicon. App branding loads the SVG asset rather than embedding its markup.

## Public policies

`/privacy` and `/terms` are currently disabled. Their source is preserved as `page.tsx.disabled` in `app/(legal)/privacy/` and `app/(legal)/terms/`, and the login screen has no policy links. Rename them back to `page.tsx` and restore the login links to enable them again. Operator/contact details are centralized in `lib/site.ts`.

The policies describe Discord OAuth (`identify` and `email`), voice connection statistics, public tierlists/images, collaboration, user administration, Vercel hosting, Neon storage, and data requests. Keep the notices aligned with the actual deployment when changing the service.

## Voice activity

The overview replaces the old tool cards with a shadcn bar chart, a top-20 ranking, and community/personal statistics with Day (24 hours), Month (30 days), Year (365 days), and All time views. Tracked Discord IDs are joined to Better Auth's Discord accounts, using account names/avatars when linked and highlighting the signed-in user. The personal ranking remains available outside the top 20. Unregistered server members can be tracked but are not given empty website accounts.

The separate Docker bot runs on the existing SSH host, with no Render costs or inbound ports. See [bot/README.md](bot/README.md) for deployment, restart behavior, retention, and secret setup. The bot uses a restricted database login and only guild/voice-state intents. Apply migrations before deploying the website. `DISCORD_GUILD_ID` defaults to the associated server (`605325191991656470`) on the website; the bot receives it from its server environment.

Verify session transitions and account matching using `node --env-file-if-exists=.env --test tests/voice.integration.test.mjs`. The test uses temporary tables and changes no real users or sessions.
