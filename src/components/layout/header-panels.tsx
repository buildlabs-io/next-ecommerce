import SearchDialog from "@/components/layout/search";
import CartDrawer from "@/components/shop/cart/cart-drawer";

export type Panel = "search" | "cart" | null;

/**
 * The search dialog and the cart drawer, in one download: HeaderClient loads this on the
 * first opening of either. Search mounts on each opening, so it starts empty; the cart stays
 * mounted, so it can slide out.
 */
export default function HeaderPanels({
  panel,
  onClose,
}: {
  panel: Panel;
  onClose: () => void;
}) {
  return (
    <>
      {panel === "search" && <SearchDialog onClose={onClose} />}
      <CartDrawer open={panel === "cart"} onClose={onClose} />
    </>
  );
}
