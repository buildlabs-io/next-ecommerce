// The "pure" entry adds Stripe.js only when loadStripe runs; the main one adds it as soon as it is imported.
import { loadStripe } from "@stripe/stripe-js/pure";

/**
 * All Stripe env access lives here so the rest of this directory — and the
 * app — never touches `process.env.STRIPE_*` directly. Deleting this whole
 * `src/lib/stripe/` directory (plus its handful of call sites) fully removes
 * Stripe from the app.
 */
export const stripeConfig = {
  /**
   * Master on/off switch. When false: checkout skips straight to placing the
   * order (no card step), and Orders skips payment verification entirely —
   * see the `stripeConfig.ENABLED` checks in checkout-form.tsx and Orders.ts.
   */
  ENABLED: process.env.NEXT_PUBLIC_ENABLE_STRIPE === "true",
  SECRET_KEY: process.env.STRIPE_SECRET_KEY as string,
  PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string,
  WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET as string,
};

export default stripeConfig;

let stripePromise: ReturnType<typeof loadStripe> | null = null;

/**
 * Client-side Stripe.js, loaded on first use by CheckoutPayment.tsx to mount <Elements>.
 * Only the payment step calls it, and only when Stripe is enabled, so other pages never load it.
 */
export const getStripe = () =>
  (stripePromise ??= loadStripe(stripeConfig.PUBLISHABLE_KEY, {
    developerTools: {
      assistant: { enabled: false },
    },
  }));
