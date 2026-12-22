# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev              # Start dev server (port 3344, Turbo)
pnpm build            # Production build
pnpm start            # Run production server
pnpm lint             # ESLint check
pnpm lint:fix         # Fix lint issues
pnpm format           # Prettier formatting
pnpm generate:types   # Regenerate Payload TypeScript types → src/lib/core/types/payload-types.ts
```

## Workflow

- Never run lint, typecheck, or any other verification/check command (`pnpm lint`, `pnpm lint:fix`, `tsc`, etc.) after making changes, unless explicitly asked to. Just make the edit.

## Stack

- **Next.js 16** (App Router) + **React 19**
- **Payload CMS 3** — headless CMS, REST API, admin UI at `/admin`
- **PostgreSQL** via `@payloadcms/db-postgres`
- **Vercel Blob** for media storage (prefix: `payload_ecommerce`)
- **Tailwind CSS 4** + **Radix UI** label + **Lucide** icons (`lucide-react`)
- **next-intl** for i18n
- **Playwright** for E2E tests
- **pnpm** as package manager (Node 26)

## Architecture

### Route Groups

- `src/app/(app)/` — public eCommerce frontend (homepage, `/products/[slug]`, `/category/[slug]`, `/checkout`, `/preview`)
- `src/app/(payload)/` — Payload admin panel and REST API routes

### Key Directories

- `src/lib/collections/` — Payload CMS collection definitions (Products, Category, Media, Users, Orders)
- `src/lib/core/` — queries, types, shared utilities
- `src/lib/providers/` — React context providers (cart state, etc.)
- `src/lib/intl/` — i18n configuration
- `src/components/` — React components organized by domain (Cart, checkout, product, layout, shared, ui)

### Data Fetching

All data fetching uses Next.js `unstable_cache` with tags for ISR invalidation. Query functions live in `src/lib/core/` and are named `queryProductBySlug`, `queryAllProducts`, `queryCategoryBySlug`, `querySiteSettings`, `querySitemapData`. Cache is revalidated via Payload collection hooks on save/delete.

### Payload Configuration (`src/payload.Global.ts`)

- Collections: Users, Category, Media (+ Orders, Products, Variants, Transactions from eCommerce plugin overrides)
- Globals: SiteSettings (home page content, branding)
- Plugins: `@payloadcms/plugin-ecommerce`, `@payloadcms/plugin-seo`, `@payloadcms/storage-vercel-blob`, custom `fixCartCurrencyUSD`
- TypeScript types auto-generated to `src/lib/core/types/payload-types.ts` — run `pnpm generate:types` after schema changes
- Rich text: Lexical editor

### Path Aliases (tsconfig)

- `@/*` → `./src/*`
- `@payload-config` → `./src/payload.Global.ts`

### Environment Variables

- `DATABASE_URL` — PostgreSQL connection string
- `NEXT_PUBLIC_BASE_URL` — Frontend base URL
- `PAYLOAD_SECRET` — Payload CMS secret
- `BLOB_TOKEN` — Vercel Blob auth
- `PREVIEW_SECRET` — Draft mode preview token
- `EMAIL_*` — Brevo SMTP credentials
- `CALLMEBOT_API_KEY` / `WHATSAPP_NUMBER` — WhatsApp order notifications

### Header and Client Code

- The header (`components/layout/header.tsx`) is rendered on the server. `header-client.tsx` is its one client boundary: the current-page mark, the mobile menu, the theme button, the accessibility panel, the admin bar, the search dialog, and the cart count and drawer. Its controls are server HTML with `data-*` hooks (`data-menu-open`, `data-search-open`, `data-cart-open`, `data-theme-toggle`, `data-a11y-*`); `openCart()` in `lib/core/util.ts` opens the cart from anywhere.
- The search dialog and the cart drawer are native `<dialog>` elements in `header-panels.tsx`, downloaded together on the first opening of either. Search asks `/api/products` as the visitor types; no product list is sent with the page.
- The admin bar loads only where an admin signed in: `Users` sets a readable `payload-editor` cookie on admin sign-in and clears it on sign-out.
- Client components get only the `general`, `cart`, `checkout`, `product` and `review_form` messages (`lib/providers/intl.tsx`); the admin gets `admin`.

### Styling Conventions

- Dark mode via `[data-theme="dark"]` selector (not `dark:` class). An element with `data-theme="dark"` is dark in both themes (the hero, the call-to-action panel).
- All colors are tokens in `src/lib/styles/globals.css` (ink and signal red); use `bg-card`, `text-muted-foreground`, `text-brand` and so on, not raw Tailwind colors.
- Buttons: `buttonClassName` in `src/lib/styles/button-styles.ts`; headings: the `page-title` and `section-title` utilities.
- Font: Rubik, self-hosted in `src/lib/styles/fonts/`.
- Images stay `unoptimized` (see `next.config.ts`).
- Shared utility: `cn()` from `clsx` + `tailwind-merge`

### Orders & Notifications

Order collection hooks send confirmation email (Brevo SMTP) and WhatsApp message (Callmebot) on creation.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
