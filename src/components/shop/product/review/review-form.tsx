import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import GenericForm from "@/components/shared/generic-form";
import { reviewFormConfig, type ReviewFormData } from "@/lib/core/types/form";
import { postJson } from "@/lib/core/util";
import type { Review } from "@/payload-types";

/** Loaded by ReviewButton on first click. It opens when it mounts and unmounts when closed, so every opening starts empty. */
export default function ReviewDialog({
  productId,
  onClose,
}: {
  productId: number;
  onClose: () => void;
}) {
  const router = useRouter();
  const t = useTranslations("review_form");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const submitReview = async (data: ReviewFormData) => {
    await postJson<Review>("reviews?depth=0", {
      ...data,
      product: productId,
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="review-form-title"
      aria-describedby="review-form-subtitle"
      className="search-dialog"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div>
          <h2 id="review-form-title" className="text-lg font-bold">
            {t("title")}
          </h2>
          <p
            id="review-form-subtitle"
            className="text-sm text-muted-foreground"
          >
            {t("subtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={t("close_aria")}
          className="icon-button -me-2 shrink-0"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="min-h-0 overflow-y-auto overscroll-contain">
        <GenericForm
          config={reviewFormConfig}
          onSubmit={submitReview}
          onSuccess={() => {
            dialogRef.current?.close();
            setTimeout(() => router.refresh(), 500);
          }}
          onCancel={() => dialogRef.current?.close()}
          disabled={!productId}
        />
      </div>
    </dialog>
  );
}
