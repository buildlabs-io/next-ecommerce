import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import { useTranslations } from "next-intl";

import ImageVideo from "@/components/shared/image-video";
import Price from "@/components/ui/price";
import { buildCartRows } from "@/lib/core/adapter";

export default function CheckoutSummary() {
  const { cart } = useCart();
  const t = useTranslations("checkout.page");

  return (
    <aside
      aria-labelledby="checkout-summary-title"
      className="min-w-0 lg:sticky lg:top-24"
    >
      <h2 id="checkout-summary-title" className="mb-4 text-xl font-bold">
        {t("yourCart")}
      </h2>

      <div className="flex flex-col gap-5 rounded-3xl bg-card p-6 sm:p-7">
        {buildCartRows(cart).map(({ item, data }, index) => {
          const quantity = item.quantity;
          if (!quantity) return null;

          const {
            product,
            variantLabel,
            price,
            originalPrice,
            discountPercent,
          } = data;

          return (
            <div className="flex items-start gap-4" key={item.id ?? index}>
              <div className="relative size-18 shrink-0 overflow-hidden rounded-xl bg-background">
                {typeof product.meta?.image === "object" && (
                  <ImageVideo
                    alt=""
                    fill
                    size="72px"
                    imgClassName="object-cover"
                    resource={product.meta.image}
                    variant="card"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="absolute inset-e-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[0.6875rem] font-bold text-primary-foreground tabular-nums"
                >
                  {quantity}
                </span>
              </div>

              <div className="flex min-w-0 grow items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="line-clamp-2 font-semibold leading-snug">
                    {product.title}
                  </p>
                  {variantLabel ? (
                    <p className="text-sm text-muted-foreground">
                      {variantLabel}
                    </p>
                  ) : null}
                  <p className="sr-only">
                    {t("quantity", { count: quantity })}
                  </p>
                  {discountPercent !== null ? (
                    <span dir="ltr" className="sale-badge mt-1 self-start">
                      -{discountPercent}%
                    </span>
                  ) : null}
                </div>

                {typeof price === "number" ? (
                  <div className="flex shrink-0 flex-col items-end gap-0.5 text-sm">
                    <Price
                      amount={price}
                      as="span"
                      data-price
                      className={
                        originalPrice !== undefined
                          ? "font-bold text-brand"
                          : "font-bold"
                      }
                    />
                    {originalPrice !== undefined ? (
                      <Price
                        amount={originalPrice}
                        as="span"
                        data-price
                        className="text-muted-foreground line-through"
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}

        <div className="flex items-baseline justify-between gap-2 border-t border-border pt-5">
          <span className="font-semibold">{t("total")}</span>
          <Price
            data-price
            className="text-2xl font-bold"
            amount={cart?.subtotal ?? 0}
          />
        </div>
      </div>
    </aside>
  );
}
