"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import Button from "@/components/ui/button";
import { buttonClassName } from "@/lib/styles/button-styles";

export default function Error({ reset }: { reset: () => void }) {
  const t = useTranslations("general");

  return (
    <div
      role="alert"
      className="container flex min-h-[64vh] flex-col items-center justify-center py-section text-center"
    >
      <h1 className="page-title">{t("somethingWentWrongTitle")}</h1>
      <p className="mt-4 max-w-md text-lg text-pretty text-muted-foreground">
        {t("somethingWentWrongDescription")}
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Button onClick={reset} size="lg">
          {t("tryAgain")}
        </Button>
        <Link
          href="/"
          className={buttonClassName({ size: "lg", variant: "outline" })}
        >
          {t("goHome")}
        </Link>
      </div>
    </div>
  );
}
