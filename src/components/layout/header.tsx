import { Moon, Search, ShoppingBag, Sun } from "lucide-react";
import { draftMode } from "next/headers";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import RenderBlocks from "@/components/blocks/render-blocks";
import AccessibilityPanel from "@/components/layout/accessibility-panel";
import HeaderClient from "@/components/layout/header-client";
import { MobileMenu, NavLinks } from "@/components/layout/navigation";
import ImageVideo from "@/components/shared/image-video";
import appConfig from "@/lib/core/config";
import type { Media, SiteSetting } from "@/payload-types";

/** The whole header is rendered here, on the server; HeaderClient only adds what needs the browser. */
export default async function Header({ settings }: { settings: SiteSetting }) {
  const [{ isEnabled: preview }, t] = await Promise.all([
    draftMode(),
    getTranslations(),
  ]);
  const { general, header } = settings;
  const navItems = header?.navItems ?? [];
  const headerBlocks = <RenderBlocks blocks={header?.blocks ?? []} />;

  return (
    <div className="sticky top-0 z-40">
      <HeaderClient preview={preview} />
      <AccessibilityPanel />

      <header className="border-b border-border bg-background/92 backdrop-blur-md supports-[not(backdrop-filter:blur(0))]:bg-background">
        <div className="container flex h-16 items-center gap-2 lg:h-18 lg:gap-8">
          <div className="flex items-center gap-1">
            <MobileMenu
              navItems={navItems}
              footer={<div className="mt-6">{headerBlocks}</div>}
            />
            {general?.logo && typeof general.logo === "object" ? (
              // The logo's own alt text may be empty: the link carries the store's name.
              <Link
                href="/"
                aria-label={appConfig.SITE_NAME || t("general.home")}
                className="flex shrink-0 items-center rounded-lg"
              >
                <ImageVideo
                  resource={general.logo as Media}
                  priority
                  size="160px"
                  imgClassName="h-9 w-auto object-contain lg:h-10"
                />
              </Link>
            ) : null}
          </div>

          <nav
            data-nav
            aria-label={t("general.mainNav")}
            className="hidden items-center gap-7 text-[0.9375rem] font-medium text-muted-foreground lg:flex"
          >
            <NavLinks className="py-2" navItems={navItems} />
          </nav>

          <div className="ms-auto flex items-center gap-0.5 lg:gap-2">
            <button
              type="button"
              data-search-open
              aria-haspopup="dialog"
              aria-label={t("general.searchProducts")}
              className="icon-button lg:w-60 lg:justify-start lg:gap-2.5 lg:border lg:border-border lg:px-4 lg:text-sm lg:text-muted-foreground"
            >
              <Search className="size-5 lg:size-4.5" />
              <span className="hidden lg:inline">
                {t("general.searchProducts")}
              </span>
            </button>
            <button
              type="button"
              data-theme-toggle
              aria-label={t("general.toggle_theme")}
              className="icon-button"
            >
              <Moon className="size-5 dark:hidden" />
              <Sun className="hidden size-5 dark:block" />
            </button>
            <div className="hidden lg:block">{headerBlocks}</div>
            <button
              type="button"
              data-cart-open
              aria-haspopup="dialog"
              aria-label={t("cart.open")}
              className="icon-button -me-2.5 lg:me-0"
            >
              <ShoppingBag className="size-5.5" />
              {/* HeaderClient fills in the count. */}
              <span
                data-cart-count
                aria-hidden="true"
                hidden
                className="badge-count"
              />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
