import { getTranslations } from "next-intl/server";

import { LazyCheckout } from "@/components/shared/lazy";
import type { Metadata } from "next";

export const dynamic = "force-static";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("checkout.page");
  return {
    title: t("title"),
    // A page of the visitor's own cart: nothing for search results.
    robots: { index: false, follow: true },
  };
}

export default async function CheckoutPage() {
  const t = await getTranslations("checkout.page");

  return (
    <div className="container pt-8 pb-section lg:pt-14">
      <h1 className="page-title mb-8 lg:mb-10">{t("title")}</h1>
      <LazyCheckout />
    </div>
  );
}
