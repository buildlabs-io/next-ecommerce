import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import { Check, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import CheckoutForm from "@/components/shop/checkout/checkout-form";
import CheckoutSummary from "@/components/shop/checkout/checkout-summary";
import { EmptyState } from "@/components/ui/message";
import { buttonClassName } from "@/lib/styles/button-styles";

export default function CheckoutClient() {
  const t = useTranslations("checkout.page");
  const { cart, clearCart } = useCart();
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // The form that had the focus is gone: the confirmation takes it, and is read out.
  useEffect(() => {
    if (successOrderId) successRef.current?.focus();
  }, [successOrderId]);

  const cartIsEmpty = !cart?.items?.length;

  const cartId = typeof cart?.id === "number" ? cart.id : undefined;

  if (cartIsEmpty && !successOrderId) {
    return (
      <EmptyState
        icon={<ShoppingBag />}
        title={t("emptyCart")}
        description={t("emptyCartDescription")}
        className="rounded-3xl bg-card py-16 [&>span]:bg-background"
        action={
          <Link href="/" className={buttonClassName({ size: "lg" })}>
            {t("continueShopping")}
          </Link>
        }
      />
    );
  }

  if (successOrderId) {
    return (
      <div
        ref={successRef}
        role="status"
        tabIndex={-1}
        className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-border px-6 py-14 text-center outline-offset-4 sm:px-10"
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-brand text-brand-foreground">
          <Check aria-hidden="true" className="size-8" strokeWidth={2.5} />
        </span>
        <p className="mt-6 text-2xl font-bold text-balance">
          {t("orderReceived")}
        </p>
        <p className="mt-2 text-pretty text-muted-foreground">
          {t("orderReceivedDescription")}
        </p>
        <p className="mt-5 rounded-full bg-card px-4 py-2 text-sm font-semibold tabular-nums">
          {t("orderId", { id: successOrderId })}
        </p>
        <Link
          href="/"
          className={buttonClassName({ size: "lg", className: "mt-8" })}
        >
          {t("backToShop")}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12">
      <section aria-labelledby="checkout-details-title" className="min-w-0">
        <h2 id="checkout-details-title" className="mb-4 text-xl font-bold">
          {t("details")}
        </h2>
        <CheckoutForm
          cartId={cartId}
          clearCart={clearCart}
          onSuccess={(orderId) => setSuccessOrderId(orderId)}
        />
      </section>
      <CheckoutSummary />
    </div>
  );
}
