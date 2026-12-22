import { cache } from "react";

import Queries from "@/lib/core/dal/queries";
import type { DalStatic } from "@/lib/core/types/types";

// import Api from "@/lib/core/dal/api";
// const Source: DalStatic = Api;

const Source: DalStatic = Queries;

/**
 * One call per request: a page and its generateMetadata ask for the same document, and the
 * layout, header and footer for the same settings. React's cache shares the first answer within
 * a render (draft previews included, where unstable_cache is skipped); across requests, the
 * tagged unstable_cache / fetch cache in each source still applies.
 */
const DAL: DalStatic = {
  queryAllProducts: cache(() => Source.queryAllProducts()),
  queryCategoryBySlug: cache((slug: string) =>
    Source.queryCategoryBySlug(slug),
  ),
  queryProductBySlug: cache((slug: string) => Source.queryProductBySlug(slug)),
  queryPageBySlug: cache((slug: string) => Source.queryPageBySlug(slug)),
  queryArchiveProducts: (options) => Source.queryArchiveProducts(options),
  queryArchivePages: (options) => Source.queryArchivePages(options),
  queryArchiveCategories: (options) => Source.queryArchiveCategories(options),
  querySiteSettings: cache(() => Source.querySiteSettings()),
  querySitemapData: cache(() => Source.querySitemapData()),
  queryCurrentUser: (req) => Source.queryCurrentUser(req),
};

export default DAL;

/*
  ============================================================
  Data Access Layer (DAL) — Mode Selector
  ============================================================

  Switch between two data strategies by toggling the imports above.

  ─────────────────────────────────────────────────────────────
  MODE 1 · Api  (Headless / REST)
  ─────────────────────────────────────────────────────────────
  Fetches data via Payload's REST endpoints (/api/)
  using Next.js fetch().

  Best for:
    • Clean frontend / backend separation
    • Payload running on a separate server or CDN edge
    • Teams that want a lighter Next.js runtime

  ⚠ IMPORTANT — Revalidation in headless mode:
    • Do NOT call revalidateTag() inside Payload collections.
    • Instead, expose a dedicated Next.js revalidation endpoint
      and call it after every mutation (hooks / external triggers).

  ─────────────────────────────────────────────────────────────
  MODE 2 · Queries  (Local Payload SDK)
  ─────────────────────────────────────────────────────────────
  Payload and Next.js share the same runtime (monolith).

*/
