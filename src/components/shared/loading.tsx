import { useTranslations } from "next-intl";

import { cn } from "@/lib/core/util";

/** The grey blocks say nothing to a screen reader: this says the page is loading. */
const LoadingStatus = () => {
  const t = useTranslations("general");
  return (
    <p role="status" className="sr-only">
      {t("loading")}
    </p>
  );
};

/** A grey block that stands in for content while the page loads. */
const Bone = ({ className }: { className?: string }) => (
  <div className={cn("rounded-lg bg-muted", className)} />
);

const CardSkeleton = () => (
  <div className="min-w-0">
    <Bone className="aspect-square rounded-2xl" />
    <Bone className="mt-3 h-4 w-4/5" />
    <Bone className="mt-2.5 h-4 w-1/3" />
  </div>
);

/** Home, category and content pages: a title, then a grid of cards, laid out like the real ones. */
export const ProductGridSkeleton = () => (
  <div className="container animate-pulse pt-8 pb-section lg:pt-14">
    <LoadingStatus />
    <Bone className="h-10 w-56 max-w-full lg:h-12 lg:w-72" />
    <Bone className="mt-5 h-5 w-full max-w-xl" />
    <Bone className="mt-2.5 h-5 w-2/3 max-w-md" />

    <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:mt-12 lg:grid-cols-4 lg:gap-y-10">
      {Array.from({ length: 8 }, (_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  </div>
);

/** The product page: gallery, then title, price, options and the button, in the same grid. */
export const ProductPageSkeleton = () => (
  <div className="container animate-pulse pt-5 pb-section lg:pt-10">
    <LoadingStatus />
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
      <div className="mx-auto w-full max-w-xl lg:mx-0 lg:grid lg:max-w-none lg:grid-cols-[4.5rem_minmax(0,1fr)] lg:gap-4">
        <div className="hidden flex-col gap-3 lg:flex">
          {Array.from({ length: 4 }, (_, index) => (
            <Bone key={index} className="aspect-3/4 rounded-xl" />
          ))}
        </div>
        <Bone className="aspect-3/4 w-full rounded-3xl" />
      </div>

      <div className="flex flex-col">
        <Bone className="h-4 w-32" />
        <Bone className="mt-4 h-9 w-4/5" />
        <Bone className="mt-3 h-7 w-28" />

        <Bone className="mt-9 h-4 w-20" />
        <div className="mt-3 flex gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Bone key={index} className="size-9 rounded-full" />
          ))}
        </div>

        <Bone className="mt-7 h-4 w-20" />
        <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <Bone key={index} className="h-12 rounded-xl" />
          ))}
        </div>

        <Bone className="mt-6 h-13 w-full rounded-full" />

        <div className="mt-8 space-y-3 border-t border-border pt-7">
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-11/12" />
          <Bone className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  </div>
);

/** The checkout page: the title, the details form and the order summary. */
export const CheckoutPageSkeleton = () => (
  <div className="container animate-pulse pt-8 pb-section lg:pt-14">
    <Bone className="mb-8 h-10 w-40 lg:mb-10 lg:h-12" />
    <CheckoutBodySkeleton />
  </div>
);

/** The form and the summary alone: the checkout page shows it while the cart loads. */
export const CheckoutBodySkeleton = () => (
  <div className="grid animate-pulse items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12">
    <LoadingStatus />
    <div>
      <Bone className="mb-4 h-6 w-36" />
      <div className="space-y-6 rounded-3xl border border-border p-6 sm:p-8">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index}>
            <Bone className="h-4 w-16" />
            <Bone className="mt-2 h-12 rounded-xl" />
          </div>
        ))}
        <Bone className="h-11 rounded-full" />
      </div>
    </div>

    <div>
      <Bone className="mb-4 h-6 w-28" />
      <div className="space-y-5 rounded-3xl bg-card p-6 sm:p-7">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="flex items-center gap-4">
            <Bone className="size-18 shrink-0 rounded-xl bg-background" />
            <div className="flex-1 space-y-2">
              <Bone className="h-4 w-3/4 bg-background" />
              <Bone className="h-4 w-1/3 bg-background" />
            </div>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-border pt-5">
          <Bone className="h-4 w-12 bg-background" />
          <Bone className="h-7 w-24 bg-background" />
        </div>
      </div>
    </div>
  </div>
);
