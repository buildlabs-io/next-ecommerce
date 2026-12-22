import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { LazyProductPurchaseSection } from "@/components/shared/lazy";
import Faq from "@/components/ui/faq";
import Price from "@/components/ui/price";
import RichText from "@/components/ui/rich-text";
import { type ProductSinglePage, RoutePath } from "@/lib/core/types/types";

export default async function ProductDescription({
  product,
}: {
  product: ProductSinglePage;
}) {
  const { purchase_section: purchase } = product;
  const t = await getTranslations("general");

  return (
    <div className="flex flex-col gap-7">
      <div>
        <nav aria-label={t("breadcrumb")} className="mb-3 text-sm">
          <ol className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
            <li>
              <Link
                href="/"
                className="touch-target transition-colors hover:text-foreground"
              >
                {t("home")}
              </Link>
            </li>
            {product.category ? (
              <li className="flex items-center gap-1.5">
                <ChevronLeft
                  aria-hidden="true"
                  className="size-3.5 shrink-0 ltr:rotate-180"
                />
                <Link
                  href={`/${RoutePath.category}/${product.category.slug}`}
                  className="touch-target transition-colors hover:text-foreground"
                >
                  {product.category.title}
                </Link>
              </li>
            ) : null}
          </ol>
        </nav>
        <h1
          dir="auto"
          className="text-start text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-[1.1] font-extrabold tracking-tight wrap-break-word text-balance"
        >
          {product.title}
        </h1>
        <div className="mt-3 text-2xl font-bold" data-price>
          {purchase.variants.length > 0 ? (
            <Price
              highestAmount={purchase.priceRange.max}
              lowestAmount={purchase.priceRange.min}
            />
          ) : (
            <Price amount={purchase.price} />
          )}
        </div>
      </div>

      <div className={purchase.variants.length ? "min-h-56" : "min-h-14"}>
        <LazyProductPurchaseSection product={purchase} />
      </div>

      {product.description ? (
        <RichText
          data={product.description}
          enableGutter={false}
          className="check-list mx-0 max-w-none border-t border-border pt-7 text-base [&_li]:my-2 [&_ul]:list-none [&_ul]:ps-0 sm:[&_ul]:ps-0"
        />
      ) : null}

      <Faq faqs={product.faqs} subject={product.title} />
    </div>
  );
}
