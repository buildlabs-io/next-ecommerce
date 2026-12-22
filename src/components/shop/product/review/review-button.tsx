"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useState } from "react";

import Button from "@/components/ui/button";

const loadDialog = () => import("@/components/shop/product/review/review-form");

// The form and its libraries download on the first click, not with the page.
const ReviewDialog = dynamic(loadDialog, { ssr: false });

/** Rendered with the page; hovering or focusing it starts the download early. */
export default function ReviewButton({ productId }: { productId: number }) {
  const t = useTranslations("review_form");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        eventName="open_review_dialog"
        variant="outline"
        aria-haspopup="dialog"
        onPointerEnter={loadDialog}
        onFocus={loadDialog}
        onClick={() => setOpen(true)}
      >
        {t("open_button")}
      </Button>
      {open && (
        <ReviewDialog productId={productId} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
