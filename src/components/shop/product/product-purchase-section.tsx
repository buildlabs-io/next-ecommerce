import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import AddToCart from "@/components/shop/cart/add-to-cart";
import Button from "@/components/ui/button";
import Price from "@/components/ui/price";
import { cn, createUrl } from "@/lib/core/util";
import {
  findVariantForOption,
  getOptionSwatch,
  getSelectedOption,
  getSelectedPurchaseVariant,
  getVariantOptionState,
  type PurchaseVariant,
} from "@/lib/core/variants";
import type { ProductPurchaseSectionData } from "@/lib/core/types/types";

type SectionProps = {
  product: ProductPurchaseSectionData;
  /** The variant named in the URL, read once here for every part of the section. */
  selected: PurchaseVariant | null;
};

export default function ProductPurchaseSectionClient({
  product,
}: {
  product: ProductPurchaseSectionData;
}) {
  const hasVariants = product.variants.length > 0;
  const selected = getSelectedPurchaseVariant(
    product,
    useSearchParams().get("variant"),
  );
  const buttonsRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  // The bar shows once the buttons have scrolled up out of view. The watched area reaches far
  // below the screen, so the buttons only leave it through the top, even after a fast jump.
  useEffect(() => {
    const buttons = buttonsRef.current;
    if (!buttons) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowBar(!entry.isIntersecting),
      { rootMargin: "0px 0px 100000px 0px" },
    );
    observer.observe(buttons);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <ProductPrice product={product} selected={selected} />
      {hasVariants ? (
        <div id="product-options">
          <VariantSelector product={product} selected={selected} />
        </div>
      ) : null}

      <StockIndicator product={product} selected={selected} />

      <div ref={buttonsRef} className="pt-5">
        <AddToCart product={product} selectedVariant={selected} />
      </div>

      {/* Phones: the price and the button stay at the bottom while the page scrolls. */}
      <div
        data-buy-bar
        data-visible={showBar || undefined}
        aria-hidden={!showBar}
        inert={!showBar}
        className="fixed inset-x-0 bottom-0 z-30 translate-y-full border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-200 ease-(--ease-out-strong) data-visible:translate-y-0 motion-reduce:transition-none lg:hidden"
      >
        <div className="flex items-center gap-4">
          <BarPrice product={product} selected={selected} />
          <div className="min-w-0 flex-1">
            <AddToCart
              product={product}
              selectedVariant={selected}
              layout="bar"
            />
          </div>
        </div>
      </div>
    </>
  );
}

/** The chosen variant's price, or the product's price or range. */
const BarPrice = ({ product, selected }: SectionProps) => {
  const { min, max } = product.priceRange;

  return (
    <div data-price className="shrink-0 text-sm font-bold">
      {selected ? (
        <Price amount={selected.price} />
      ) : product.variants.length && min !== max ? (
        <Price lowestAmount={min} highestAmount={max} />
      ) : (
        <Price amount={product.price} />
      )}
    </div>
  );
};

const ProductPrice = ({ product, selected: selectedVariant }: SectionProps) => {
  // The page heading already shows the price or the range; this is the chosen variant's own price.
  if (!selectedVariant || product.priceRange.max === product.priceRange.min)
    return null;
  const { price, originalPrice } = selectedVariant;
  const hasDiscount =
    typeof originalPrice === "number" && originalPrice > price;

  return (
    <p className="mb-5 flex items-baseline gap-2.5">
      {hasDiscount ? (
        <Price
          amount={originalPrice}
          as="span"
          data-price
          className="text-base font-medium text-muted-foreground line-through"
        />
      ) : null}
      <Price
        amount={price}
        as="span"
        data-price
        className={cn("text-xl font-bold", hasDiscount && "text-brand")}
      />
    </p>
  );
};

const VariantSelector = ({
  product,
  selected: selectedVariant,
}: SectionProps) => {
  const t = useTranslations("product.addToCart");

  // The address is read on the click itself, so the selector does not track it while rendering.
  const selectOption = (typeIndex: number, optionID: string) => {
    const nextVariant = findVariantForOption(
      product,
      selectedVariant,
      typeIndex,
      optionID,
    );
    if (!nextVariant) return;

    const params = new URLSearchParams(window.location.search);
    params.set("variant", nextVariant.id);

    window.history.replaceState(
      null,
      "",
      createUrl(window.location.pathname, params),
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {product.variantTypes.map((type, typeIndex) => {
        const selectedOption = getSelectedOption(type, selectedVariant);
        const style = type.selectorStyle;

        return (
          <div key={type.typeId} role="group" aria-label={type.typeLabel}>
            {/* The group's name with the choice beside it, for every kind of selector. */}
            <p className="mb-3 flex items-baseline gap-2 text-sm">
              <span className="font-semibold">{type.typeLabel}</span>
              {selectedOption && style !== "select" ? (
                <span className="text-muted-foreground">
                  {selectedOption.label}
                </span>
              ) : null}
            </p>

            {style === "swatch" ? (
              <div className="flex min-h-11 flex-wrap items-center gap-3 px-0.5">
                {type.options.map((option) => {
                  const isSelected = selectedVariant?.optionIds.includes(
                    option.id,
                  );
                  const optionState = getVariantOptionState(
                    product,
                    selectedVariant,
                    typeIndex,
                    option.id,
                  );
                  const isSoldOut = optionState === "soldOut";

                  if (optionState === "unavailable") return null;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      title={`${option.label}${isSoldOut ? ` — ${t("soldOut")}` : ""}`}
                      aria-label={`${type.typeLabel}: ${option.label}${isSoldOut ? ` — ${t("soldOut")}` : ""}`}
                      aria-pressed={isSelected}
                      onClick={() => selectOption(typeIndex, option.id)}
                      className={cn(
                        "touch-target size-9 shrink-0 cursor-pointer rounded-full ring-offset-2 ring-offset-background transition-[box-shadow,scale] duration-150 motion-safe:hover:scale-105",
                        isSelected
                          ? "ring-2 ring-foreground"
                          : "ring-1 ring-foreground/15 hover:ring-foreground/40",
                        isSoldOut && "opacity-60",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 overflow-hidden rounded-full"
                        style={{ background: getOptionSwatch(option) }}
                      >
                        {/* One stroke across, edged in the page color so it shows on any swatch. */}
                        {isSoldOut ? (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-s-[-15%] top-1/2 h-0.5 w-[130%] -translate-y-1/2 -rotate-45 bg-foreground shadow-[0_0_0_1px_var(--background)]"
                          />
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : style === "select" ? (
              <div>
                <select
                  value={selectedOption?.id ?? ""}
                  onChange={(event) =>
                    selectOption(typeIndex, event.target.value)
                  }
                  className="h-12 w-full cursor-pointer rounded-xl border border-input bg-background px-4 text-base text-foreground transition-colors hover:border-foreground/60 focus-visible:border-foreground"
                  aria-label={type.typeLabel}
                >
                  {type.options.map((option) => {
                    const optionState = getVariantOptionState(
                      product,
                      selectedVariant,
                      typeIndex,
                      option.id,
                    );

                    if (optionState === "unavailable") return null;

                    return (
                      <option key={option.id} value={option.id}>
                        {option.label}
                        {optionState === "soldOut" ? ` — ${t("soldOut")}` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
                {type.options.map((option) => {
                  const isSelected = selectedVariant?.optionIds.includes(
                    option.id,
                  );
                  const optionState = getVariantOptionState(
                    product,
                    selectedVariant,
                    typeIndex,
                    option.id,
                  );
                  const isSoldOut = optionState === "soldOut";

                  if (optionState === "unavailable") return null;

                  return (
                    <Button
                      key={option.id}
                      variant="select"
                      size="clear"
                      selected={isSelected}
                      aria-pressed={isSelected}
                      aria-label={`${type.typeLabel}: ${option.label}${isSoldOut ? ` — ${t("soldOut")}` : ""}`}
                      className={cn(
                        "relative min-h-12 overflow-hidden px-3 text-sm font-semibold",
                        !isSelected &&
                          isSoldOut &&
                          "bg-card text-muted-foreground hover:border-border",
                      )}
                      onClick={() => selectOption(typeIndex, option.id)}
                    >
                      <span className="relative z-10 flex flex-col items-center leading-tight">
                        <span>{option.label}</span>
                      </span>
                      {isSoldOut ? (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-s-[-10%] top-1/2 h-px w-[120%] rotate-[-18deg] bg-muted-foreground/50"
                        />
                      ) : null}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const StockIndicator = ({
  product,
  selected: selectedVariant,
}: SectionProps) => {
  const t = useTranslations("product.stock");

  const stockQuantity = selectedVariant
    ? selectedVariant.inventory
    : Number(product.inventory ?? 0);
  const stockMessage =
    stockQuantity > 0 && stockQuantity < 5
      ? t("onlyLeft", { count: stockQuantity })
      : null;
  if (!stockMessage) return null;

  return (
    <p
      role="status"
      className="mt-5 flex items-center gap-2 text-sm font-semibold text-brand"
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-brand" />
      {stockMessage}
    </p>
  );
};
