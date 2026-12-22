import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import { ShoppingBag, Undo2, X } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import ImageVideo from "@/components/shared/image-video";
import {
  type CartItem,
  DeleteItemButton,
  EditItemQuantityButton,
  itemTitle,
} from "@/components/shop/cart/cart-controls";
import { EmptyState } from "@/components/ui/message";
import Price from "@/components/ui/price";
import { buildCartRows, getCartQuantity } from "@/lib/core/adapter";
import { RoutePath } from "@/lib/core/types/types";
import { cn, trackPixelEvent } from "@/lib/core/util";
import { buttonClassName } from "@/lib/styles/button-styles";

/** The cart, from the end edge. A modal dialog: focus stays in it, and Escape or the backdrop closes it. */
export default function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("cart");
  const { addItem, cart } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // The row removed last, until it is brought back, another is removed or the cart closes.
  const [removed, setRemoved] = useState<CartItem | null>(null);
  const rows = buildCartRows(cart);
  const quantity = getCartQuantity(cart) ?? 0;
  const close = () => dialogRef.current?.close();

  // The removed row took the focus with it: it goes to the button that brings the row back.
  useEffect(() => {
    if (removed) undoRef.current?.focus();
  }, [removed]);

  const undoRemove = async () => {
    if (!removed) return;
    const product =
      typeof removed.product === "object"
        ? removed.product?.id
        : removed.product;
    const variant =
      typeof removed.variant === "object"
        ? removed.variant?.id
        : removed.variant;
    setRemoved(null);
    // The undo button goes away: the focus goes to the title, which reads the new count.
    titleRef.current?.focus();
    if (product) {
      await addItem(
        { product, variant: variant ?? undefined },
        removed.quantity ?? 1,
      );
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-title"
      className="side-sheet from-end"
      onClose={() => {
        setRemoved(null);
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="flex items-center justify-between border-b border-border py-3 ps-5 pe-3">
        <h2
          ref={titleRef}
          id="cart-title"
          tabIndex={-1}
          className="flex items-baseline gap-2 text-lg font-bold outline-offset-4"
        >
          {t("title")}
          {quantity ? (
            <span className="text-sm font-medium text-muted-foreground tabular-nums">
              {t("itemsCount", { count: quantity })}
            </span>
          ) : null}
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label={t("close")}
          className="icon-button"
        >
          <X className="size-5" />
        </button>
      </div>

      {removed ? (
        <div className="flex items-center justify-between gap-3 border-b border-border bg-card py-1 ps-5 pe-3 text-sm">
          <p role="status" className="min-w-0 truncate">
            {t("removed", { title: itemTitle(removed) })}
          </p>
          <button
            ref={undoRef}
            type="button"
            onClick={undoRemove}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 font-semibold transition-colors hover:bg-accent"
          >
            <Undo2 className="size-4" />
            {t("undo")}
          </button>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag />}
          title={t("emptyTitle")}
          description={t("emptyDescription")}
          className="flex-1 justify-center"
          action={
            <button
              type="button"
              onClick={close}
              className={buttonClassName({ variant: "outline" })}
            >
              {t("continueShopping")}
            </button>
          }
        />
      ) : (
        <>
          <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto overscroll-contain px-5">
            {rows.map(({ item, data }) => {
              const { product, variantLabel, price, originalPrice } = data;

              return (
                <li key={item.id} className="flex gap-4 py-5">
                  <Link
                    href={`/${RoutePath.product}/${product.slug}`}
                    onClick={close}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative size-22 shrink-0 overflow-hidden rounded-xl bg-card"
                  >
                    {typeof product.meta?.image === "object" &&
                    product.meta.image ? (
                      <ImageVideo
                        resource={product.meta.image}
                        alt=""
                        variant="card"
                        fill
                        size="88px"
                        imgClassName="object-cover"
                      />
                    ) : null}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/${RoutePath.product}/${product.slug}`}
                        onClick={close}
                        className="line-clamp-2 font-semibold leading-snug underline-offset-4 hover:underline"
                      >
                        {product.title}
                      </Link>
                      <DeleteItemButton item={item} onRemoved={setRemoved} />
                    </div>
                    {variantLabel ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {variantLabel}
                      </p>
                    ) : null}

                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      <div className="flex h-11 items-center rounded-full border border-border">
                        <EditItemQuantityButton item={item} type="minus" />
                        {/* Read out when the buttons beside it change it. */}
                        <span
                          aria-live="polite"
                          className="w-6 text-center text-sm font-semibold tabular-nums"
                        >
                          <span className="sr-only">{t("quantity")} </span>
                          {item.quantity}
                        </span>
                        <EditItemQuantityButton item={item} type="plus" />
                      </div>
                      {typeof price === "number" ? (
                        <div className="text-end text-sm leading-tight">
                          <Price
                            amount={price}
                            data-price
                            className={cn(
                              "font-bold",
                              originalPrice !== undefined && "text-brand",
                            )}
                          />
                          {originalPrice !== undefined ? (
                            <Price
                              amount={originalPrice}
                              data-price
                              className="text-xs text-muted-foreground line-through"
                            />
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-border px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {typeof cart?.subtotal === "number" ? (
              <div className="mb-4 flex items-baseline justify-between">
                <span className="font-semibold">{t("total")}</span>
                <Price
                  amount={cart.subtotal}
                  data-price
                  className="text-xl font-bold"
                />
              </div>
            ) : null}
            <Link
              href="/checkout"
              onClick={() => {
                trackPixelEvent("begin_checkout");
                close();
              }}
              className={buttonClassName({ size: "lg", className: "w-full" })}
            >
              {t("checkout")}
            </Link>
          </div>
        </>
      )}
    </dialog>
  );
}
