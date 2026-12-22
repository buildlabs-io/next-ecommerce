import Link from "next/link";

import ImageVideo from "@/components/shared/image-video";
import Price from "@/components/ui/price";
import { getProductPricing } from "@/lib/core/adapter";
import appConfig from "@/lib/core/config";
import { RoutePath } from "@/lib/core/types/types";
import { cn, getSizedVariant } from "@/lib/core/util";
import type { Category, Page, Product, SeoMedia } from "@/payload-types";

export type CardModel = Product | Page | Category;

const resolveMedia = (media: number | SeoMedia): SeoMedia | null =>
  typeof media === "object" ? media : null;

const resolveModel = (model: CardModel, route: RoutePath) => {
  if (route === RoutePath.page) {
    const page = model as Page;
    return {
      href: `/${page.slug === appConfig.HOME_SLUG ? "" : page.slug}`,
      image: resolveMedia(page.meta.image),
      description: page.meta.description,
      product: null,
    };
  }

  if (route === RoutePath.product) {
    const product = model as Product;
    return {
      href: `/${route}/${product.slug}`,
      image: resolveMedia(product.meta.image),
      description: null,
      product,
    };
  }

  const category = model as Category;
  return {
    href: `/${route}/${category.slug}`,
    image: resolveMedia(category.meta.image),
    description: null,
    product: null,
  };
};

export default function ModelCard({
  model,
  route,
  tabIndex,
}: {
  model: CardModel;
  route: RoutePath;
  tabIndex?: number;
}) {
  const { description, href, image, product } = resolveModel(model, route);
  const pricing = product ? getProductPricing(product) : null;
  const price = pricing?.price;
  const originalPrice = pricing?.originalPrice;
  const discountPercent = pricing?.discountPercent ?? null;
  const cardImage = image ? getSizedVariant(image, "card") : null;
  const hasSquareCardImage =
    cardImage?.width &&
    cardImage?.height &&
    Math.abs(cardImage.width - cardImage.height) <= 1;

  return (
    <Link
      href={href}
      tabIndex={tabIndex}
      className="group flex h-full min-w-0 flex-col rounded-2xl outline-offset-4"
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-card">
        {image ? (
          // The card's title is right below: the photo adds nothing to the link's name.
          <ImageVideo
            resource={image}
            alt=""
            variant={hasSquareCardImage ? "card" : undefined}
            fill
            size="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
            imgClassName="object-cover transition-transform duration-500 ease-(--ease-out-strong) motion-safe:group-hover:scale-[1.04]"
            videoClassName="h-full w-full object-cover"
          />
        ) : null}

        {discountPercent !== null ? (
          <span dir="ltr" className="sale-badge absolute inset-e-3 top-3">
            -{discountPercent}%
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-0.5 pt-3">
        <h3
          dir="auto"
          className={cn(
            "line-clamp-2 text-start font-semibold leading-snug wrap-break-word",
            route === RoutePath.category ? "text-lg" : "text-[0.9375rem]",
          )}
        >
          {model.title}
        </h3>

        {description ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}

        {typeof price === "number" ? (
          <p className="mt-auto flex flex-wrap items-baseline gap-x-2">
            <Price
              amount={price}
              as="span"
              data-price
              className={cn(
                "font-bold",
                originalPrice !== undefined && "text-brand",
              )}
            />
            {originalPrice !== undefined ? (
              <Price
                amount={originalPrice}
                as="span"
                data-price
                className="text-sm text-muted-foreground line-through"
              />
            ) : null}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
