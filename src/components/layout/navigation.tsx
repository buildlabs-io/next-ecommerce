import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";

import CmsLink from "@/components/shared/cms-link";
import { cn } from "@/lib/core/util";
import type { SiteSetting } from "@/payload-types";
import type { ReactNode } from "react";

export type NavItems = NonNullable<
  NonNullable<SiteSetting["header"]>["navItems"]
>;

/** Rendered on the server; HeaderClient marks the current page with aria-current. */
export const NavLinks = ({
  className,
  navItems,
}: {
  className: string;
  navItems: NavItems;
}) =>
  navItems.map(({ id, link }, index) => (
    <CmsLink
      key={id ?? index}
      link={link}
      appearance="plain"
      className={cn(
        "transition-colors hover:text-foreground aria-[current=page]:text-foreground",
        className,
      )}
    />
  ));

/** Rendered on the server; HeaderClient opens and closes it. */
export const MobileMenu = ({
  navItems,
  footer,
}: {
  navItems: NavItems;
  footer?: ReactNode;
}) => {
  const t = useTranslations("general");

  return (
    <div className="lg:hidden">
      <button
        type="button"
        data-menu-open
        aria-haspopup="dialog"
        aria-label={t("openMenu")}
        className="icon-button -ms-2.5"
      >
        <Menu className="size-5.5" />
      </button>

      <dialog
        id="mobile-menu"
        aria-label={t("menu")}
        className="side-sheet from-start px-4 pt-3 pb-6"
      >
        <button
          type="button"
          data-menu-close
          aria-label={t("closeMenu")}
          className="icon-button -ms-1.5"
        >
          <X className="size-5.5" />
        </button>

        <nav
          data-nav
          aria-label={t("mainNav")}
          className="mt-4 flex flex-1 flex-col"
        >
          <NavLinks
            className="flex min-h-14 items-center border-b border-border text-2xl font-bold tracking-tight text-foreground aria-[current=page]:text-brand"
            navItems={navItems}
          />
        </nav>

        {footer}
      </dialog>
    </div>
  );
};
