"use client";

import dynamic from "next/dynamic";

import { CheckoutBodySkeleton } from "@/components/shared/loading";

// Each of these is its own download, so a page only gets the ones it shows.

/** The drifting row of cards (Embla): only on pages with one. Rendered on the server too. */
export const LazyAutoScrollRow = dynamic(
  () => import("@/components/shared/auto-scroll-row"),
);

/** Choosing a variant and adding to the cart: only on product pages. It reads the URL, so it renders in the browser. */
export const LazyProductPurchaseSection = dynamic(
  () => import("@/components/shop/product/product-purchase-section"),
  {
    ssr: false,
    // Only the button: the wrapper on the product page keeps the room for the options.
    loading: () => (
      <div
        aria-hidden="true"
        className="h-13 animate-pulse rounded-full bg-muted"
      />
    ),
  },
);

/** The checkout form and summary: they show the cart, which lives in the browser. */
export const LazyCheckout = dynamic(
  () => import("@/components/shop/checkout"),
  {
    ssr: false,
    loading: () => <CheckoutBodySkeleton />,
  },
);
