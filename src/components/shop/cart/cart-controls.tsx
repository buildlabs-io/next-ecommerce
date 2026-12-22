import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import type { Cart } from "@/payload-types";

export type CartItem = NonNullable<Cart["items"]>[number];

const STEP_BUTTON =
  "flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35";

/** The product's name, so each row's buttons say which product they change. */
export const itemTitle = (item: CartItem) =>
  item.product && typeof item.product === "object" ? item.product.title : "";

/** Whether one more fits in stock. */
const canAddOne = (item: CartItem) => {
  const target =
    item.variant && typeof item.variant === "object"
      ? item.variant
      : item.product && typeof item.product === "object"
        ? item.product
        : null;
  const inventory = target?.inventory;
  return typeof inventory !== "number" || (item.quantity ?? 0) < inventory;
};

export const EditItemQuantityButton = ({
  type,
  item,
}: {
  item: CartItem;
  type: "minus" | "plus";
}) => {
  const t = useTranslations("cart");
  const { decrementItem, incrementItem, isLoading } = useCart();
  const disabled =
    !item?.id || isLoading || (type === "plus" && !canAddOne(item));

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={`${type === "plus" ? t("increase") : t("decrease")}: ${itemTitle(item)}`}
      className={STEP_BUTTON}
      onClick={() => {
        if (!item?.id) return;
        if (type === "plus") incrementItem(item.id);
        else decrementItem(item.id);
      }}
    >
      {type === "plus" ? (
        <Plus className="size-4" />
      ) : (
        <Minus className="size-4" />
      )}
    </button>
  );
};

/** Removes the row at once; the drawer then offers to bring it back. */
export const DeleteItemButton = ({
  item,
  onRemoved,
}: {
  item: CartItem;
  onRemoved?: (item: CartItem) => void;
}) => {
  const t = useTranslations("cart");
  const { isLoading, removeItem } = useCart();

  return (
    <button
      type="button"
      aria-label={`${t("remove")}: ${itemTitle(item)}`}
      disabled={!item?.id || isLoading}
      className="-me-3 -mt-2.5 flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-35"
      onClick={async () => {
        if (!item?.id) return;
        await removeItem(item.id);
        onRemoved?.(item);
      }}
    >
      <Trash2 className="size-4" />
    </button>
  );
};
