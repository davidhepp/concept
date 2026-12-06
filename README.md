This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Tierlists

- `/dashboard` lists public tierlists, most recently updated first.
- Signed-in Discord users can create tierlists at `/dashboard/new`.
- The author or an admin can upload images, drag them between tiers, reorder them, and edit tier labels, colors, and order. Select an image to rename it, remove it, or move it using the tier menu.
- Click **Save changes** to publish edits. Other users have view access only. Save, upload, and delete endpoints allow the author or an admin; deletion is available inside edit mode.
- Up to 100 images and 15 tiers per tierlist. PNG, JPEG, and WebP uploads are limited to 5 MB each and converted to WebP thumbnails stored in PostgreSQL.

Apply application database migrations with `npm run db:migrate` after setting `DATABASE_URL`. This assumes the existing Better Auth tables have already been migrated. Migration tracking makes this command safe to rerun.

Run `npm test` for board and image checks, and `npm run test:db` for database ownership, concurrency, and ordering checks. Database tests roll back all fixture records. Node.js 22.18+ is required for the native TypeScript test runner.

### Shared editing

Signed-in users can request edit access from a tierlist's view page. The owner or an admin can approve or decline requests and remove existing editors through **Edit access**. Approved editors can edit the board and upload images; deleting the tierlist and managing access remain owner/admin actions.

Saved boards and permissions refresh every five seconds while the page is visible. Editors keep their local draft when another person saves. Independent changes merge on save; conflicting changes are rejected without overwriting the draft. **Discard edits and load latest** replaces the draft with the latest saved version. This is shared editing with synchronized saves, not live broadcasting of unsaved drag movements.
