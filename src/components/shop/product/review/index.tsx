import { Star } from "lucide-react";
import { getTranslations } from "next-intl/server";

import ReviewButton from "@/components/shop/product/review/review-button";
import { calculateAverageRating, cn, formatDate } from "@/lib/core/util";
import type { Review } from "@/payload-types";

const Stars = ({
  rating,
  label,
  className,
}: {
  rating: number;
  label: string;
  className?: string;
}) => (
  <div
    role="img"
    aria-label={label}
    className={cn("flex items-center gap-0.5", className)}
  >
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        aria-hidden="true"
        className={cn(
          "size-4",
          i < Math.round(rating)
            ? "fill-foreground text-foreground"
            : "text-muted-foreground/45",
        )}
      />
    ))}
  </div>
);

export default async function ProductReviews({
  reviews,
  productId,
}: {
  reviews: Review[];
  productId: number;
}) {
  const t = await getTranslations("product");
  const average = reviews?.length ? calculateAverageRating(reviews) : 0;

  return (
    <section className="mt-section grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="section-title">{t("customer_reviews")}</h2>
        {reviews?.length ? (
          <div className="mt-5 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="text-5xl leading-none font-extrabold tracking-tight tabular-nums"
            >
              {average.toFixed(1)}
            </span>
            <div>
              <Stars
                rating={average}
                label={t("ratingLabel", { rating: average.toFixed(1) })}
              />
              <p className="mt-1 text-sm text-muted-foreground">
                {t("reviewsCount", { count: reviews.length })}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-muted-foreground">{t("noReviews")}</p>
        )}
        <div className="mt-6">
          <ReviewButton productId={productId} />
        </div>
      </div>

      {reviews?.length ? (
        <ul className="divide-y divide-border border-y border-border">
          {reviews.map((review) => (
            <li key={review.id} className="py-7">
              <div className="flex items-center justify-between gap-4">
                <Stars
                  rating={review.rating}
                  label={t("ratingLabel", { rating: review.rating })}
                />
                <time
                  dateTime={review.createdAt}
                  className="text-sm text-muted-foreground"
                >
                  {formatDate(review.createdAt)}
                </time>
              </div>
              <h3 className="mt-3 font-bold wrap-break-word">{review.title}</h3>
              <p className="mt-2 leading-relaxed wrap-break-word text-muted-foreground">
                {review.body}
              </p>
              <p className="mt-3 text-sm font-semibold">{review.authorName}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
