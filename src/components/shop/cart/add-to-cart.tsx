import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import { Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { type MouseEvent, useState } from "react";
import { toast } from "sonner";

import Button from "@/components/ui/button";
import { cn, isMotionReduced, openCart } from "@/lib/core/util";
import type { ProductPurchaseSectionData } from "@/lib/core/types/types";
import type { PurchaseVariant } from "@/lib/core/variants";

/** "bar": the sticky bar on phones. No share button, and with no variant chosen it leads to the options. */
export default function AddToCart({
  product,
  selectedVariant,
  layout = "inline",
}: {
  product: ProductPurchaseSectionData;
  selectedVariant: PurchaseVariant | null;
  layout?: "inline" | "bar";
}) {
  const t = useTranslations("product.addToCart");
  const { addItem, cart, isLoading } = useCart();
  // From the click until the cart answers: the button says so, and takes no second click.
  const [adding, setAdding] = useState(false);

  const hasVariants = product.variants.length > 0;

  const needsVariantSelection = hasVariants && !selectedVariant;
  const isSoldOut = hasVariants
    ? Boolean(selectedVariant && selectedVariant.inventory <= 0)
    : Number(product.inventory ?? 0) <= 0;

  // How many of this exact item the cart already holds: no more than the stock can be added.
  const isDisabled = () => {
    if (isLoading) return true;

    if (hasVariants) {
      if (!selectedVariant || selectedVariant.inventory <= 0) return true;

      const existingQty =
        cart?.items?.find((item) => {
          const variantID =
            typeof item.variant === "object" ? item.variant?.id : item.variant;
          return String(variantID) === selectedVariant.id;
        })?.quantity ?? 0;

      return Number(existingQty) >= selectedVariant.inventory;
    }

    const stock = Number(product.inventory ?? 0);
    if (stock <= 0) return true;

    const existingQty =
      cart?.items?.find((item) => {
        const productID =
          typeof item.product === "object" ? item.product?.id : item.product;
        return productID === product.id && !item.variant;
      })?.quantity ?? 0;

    return Number(existingQty) >= stock;
  };
  const disabled = isDisabled();

  const addToCart = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (hasVariants && !selectedVariant) {
      toast.error(t("selectVariant"));
      return;
    }

    setAdding(true);
    addItem({
      product: product.id,
      variant: selectedVariant ? Number(selectedVariant.id) : undefined,
    })
      .then(() => {
        toast.success(t("added"));
        openCart();
      })
      .catch(() => toast.error(t("addFailed")))
      .finally(() => setAdding(false));
  };
  // The system share sheet where there is one; elsewhere the link is copied.
  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success(t("linkCopied"));
      }
    } catch {
      // Closing the share sheet also lands here: nothing to report.
    }
  };
  const leadsToOptions = layout === "bar" && needsVariantSelection;
  // Brings the options into view and puts the focus on the first, so the keyboard lands there too.
  const showOptions = () => {
    const options = document.getElementById("product-options");
    options?.scrollIntoView({
      behavior: isMotionReduced() ? "auto" : "smooth",
      block: "center",
    });
    options
      ?.querySelector<HTMLElement>("button, select")
      ?.focus({ preventScroll: true });
  };

  return (
    <div className="flex w-full items-stretch gap-3">
      <Button
        size={layout === "bar" ? "default" : "lg"}
        className={cn(
          "flex-1 disabled:opacity-100",
          isSoldOut && "bg-muted text-muted-foreground",
          needsVariantSelection &&
            !leadsToOptions &&
            "bg-muted text-muted-foreground",
        )}
        disabled={leadsToOptions ? false : disabled || adding}
        aria-busy={adding || undefined}
        onClick={leadsToOptions ? showOptions : addToCart}
        eventName="add_to_cart"
      >
        {isSoldOut
          ? t("soldOut")
          : needsVariantSelection
            ? t("chooseOptions")
            : adding
              ? t("adding")
              : t("button")}
      </Button>

      {layout === "inline" && (
        <Button
          onClick={handleShare}
          aria-label={t("share")}
          variant="outline"
          size="clear"
          className="size-13 shrink-0"
        >
          <Share2 className="size-5" />
        </Button>
      )}
    </div>
  );
}
