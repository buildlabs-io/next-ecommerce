import { Search } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { buttonClassName } from "@/lib/styles/button-styles";

export default async function NotFound() {
  const t = await getTranslations("general");

  return (
    <div className="container flex min-h-[64vh] flex-col items-center justify-center py-section text-center">
      <p
        aria-hidden="true"
        dir="ltr"
        className="text-[clamp(5.5rem,4rem+7vw,10rem)] leading-[0.85] font-black tracking-[-0.04em] text-brand tabular-nums"
      >
        404
      </p>
      <h1 className="page-title mt-6">{t("pageNotFound")}</h1>
      <p className="mt-4 max-w-md text-lg text-pretty text-muted-foreground">
        {t("pageNotFoundDescription")}
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClassName({ size: "lg" })}>
          {t("goHome")}
        </Link>
        {/* The header opens the search dialog for any element with this attribute. */}
        <button
          type="button"
          data-search-open
          aria-haspopup="dialog"
          className={buttonClassName({ size: "lg", variant: "outline" })}
        >
          <Search aria-hidden="true" className="size-4.5" />
          {t("searchProducts")}
        </button>
      </div>
    </div>
  );
}
