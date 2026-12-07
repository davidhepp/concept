# Concept

A collection of tools for a Discord community. Sign in with Discord to create content and collaborate; public tierlists remain available to guests.

## Routes

- `/dashboard` — tool overview and default landing page.
- `/tierlists` — public tierlists, most recently updated first.
- `/tierlists/new` — create a tierlist (sign-in required).
- `/tierlists/[id]` — view a tierlist or enter edit mode when authorized.
- `/login` — Discord sign-in.

Previous `/dashboard/new` and `/dashboard/[id]` links redirect to their `/tierlists` equivalents.

## Adding another tool

1. Add its pages under `app/(workspace)/<tool>/`. The route group provides the shared sidebar, header, and account controls without adding a URL segment.
2. Register the tool's title, description, route, and Lucide icon in `lib/tools.ts`. The sidebar, active section header, and overview cards use this registry.
3. Keep feature components in `components/<tool>/` and server/data logic in `lib/<tool>/`. Reserve `components/shell/` for the shared layout and `components/ui/` for shadcn primitives.
4. Add page metadata. Titles inherit the `%s | Concept` template.

## Tierlists

Authors, approved editors, and admins can upload images, rank them with drag and drop, and customize tier labels, colors, and order. Select an image to rename, remove, or move it with the tier menu. Click **Save changes** to publish edits.

Tierlists support up to 100 images and 15 tiers. PNG, JPEG, and WebP files are limited to 5 MB each and converted to WebP thumbnails stored in PostgreSQL.

Signed-in users can request edit access. Owners and admins can approve, decline, or revoke access through **Edit access**. Deleting a tierlist is available inside edit mode to owners and admins only.

Saved boards and permissions refresh every five seconds while the page is visible. Independent changes merge on save; conflicts keep the local draft intact. **Discard edits and load latest** replaces the draft with the latest saved version. Unsaved movements are not broadcast live.

## Database and verification

Configure `DATABASE_URL`, the Better Auth secret and URL, and Discord OAuth credentials in `.env`. Existing Better Auth tables must be migrated before applying application migrations with `npm run db:migrate`.

Database connections normalize legacy `sslmode=prefer`, `require`, and `verify-ca` aliases to explicit `verify-full`, preserving node-postgres's current certificate verification. Explicit SSL settings and opt-in libpq compatibility are preserved.

- `npm test` — board, image processing, merge, and database URL checks.
- `npm run test:db` — database permissions, collaboration, and ordering checks; all fixture records are rolled back.
- `npm run lint` — ESLint.
- `npm run build` — production build.

Node.js 22.18+ is required for the native TypeScript test runner. The project owner starts the development server.
