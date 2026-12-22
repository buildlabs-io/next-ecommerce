"use client";

import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore } from "react";

import { getCartQuantity } from "@/lib/core/adapter";
import { AppConst } from "@/lib/core/types/types";
import useAccessibility from "@/lib/providers/accessibility";
import useThemeToggle from "@/lib/providers/theme";
import type { Panel } from "@/components/layout/header-panels";

// Large downloads that most visits never need: loaded on first use only.
const AdminBar = dynamic(() => import("@/components/layout/admin-bar"), {
  ssr: false,
});
const HeaderPanels = dynamic(
  () => import("@/components/layout/header-panels"),
  {
    ssr: false,
  },
);

const hasEditorCookie = () =>
  document.cookie
    .split("; ")
    .some((cookie) => cookie.startsWith(`${AppConst.EDITOR_COOKIE}=`));

// Only a browser where an admin signed in (it has the marker cookie), on a screen wide enough for the bar.
const mayEdit = () =>
  hasEditorCookie() && window.matchMedia("(min-width: 48rem)").matches;

const noSubscription = () => () => {};

const isCurrentPage = (pathname: string, href: string | null) =>
  Boolean(href) &&
  (pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)));

/**
 * The header is rendered on the server. This adds what needs the browser:
 * the admin bar for admins, the current-page mark on the menu links, the mobile menu,
 * the search dialog and cart drawer (one download, on first use), the cart count,
 * the theme button and the accessibility panel.
 */
export default function HeaderClient({ preview }: { preview: boolean }) {
  const pathname = usePathname();
  const showAdminBar =
    useSyncExternalStore(noSubscription, mayEdit, () => false) || preview;
  const t = useTranslations("cart");
  const { cart } = useCart();
  const quantity = getCartQuantity(cart) ?? 0;
  // Loaded on the first opening of search or the cart, then kept.
  const [panelsLoaded, setPanelsLoaded] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  useThemeToggle();
  useAccessibility();

  useEffect(() => {
    const button = document.querySelector("[data-cart-open]");
    const badge = document.querySelector("[data-cart-count]");
    if (!button || !(badge instanceof HTMLElement)) return;

    badge.textContent = String(quantity);
    badge.hidden = quantity === 0;
    button.setAttribute(
      "aria-label",
      quantity ? `${t("open")} (${quantity})` : t("open"),
    );
  }, [quantity, t]);

  useEffect(() => {
    const current = decodeURI(pathname);
    for (const link of document.querySelectorAll("[data-nav] a")) {
      const href = link.getAttribute("href");
      if (isCurrentPage(current, href && decodeURI(href))) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }, [pathname]);

  useEffect(() => {
    const menu = document.getElementById("mobile-menu");
    if (!(menu instanceof HTMLDialogElement)) return;

    const open = (next: Panel) => {
      setPanelsLoaded(true);
      setPanel(next);
    };
    const openCart = () => open("cart");
    const onClick = ({ target }: MouseEvent) => {
      if (!(target instanceof Element)) return;
      if (target.closest("[data-search-open]")) return open("search");
      if (target.closest("[data-cart-open]")) return openCart();
      if (target.closest("[data-menu-open]")) return menu.showModal();
      // A click on the dialog itself is a click on its backdrop.
      if (
        target === menu ||
        target.closest("[data-menu-close]") ||
        target.closest("#mobile-menu a")
      ) {
        menu.close();
      }
    };

    document.addEventListener("click", onClick);
    window.addEventListener(AppConst.CART_OPEN_EVENT, openCart);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(AppConst.CART_OPEN_EVENT, openCart);
    };
  }, []);

  return (
    <>
      {showAdminBar && <AdminBar preview={preview} />}
      {panelsLoaded && (
        <HeaderPanels panel={panel} onClose={() => setPanel(null)} />
      )}
    </>
  );
}
