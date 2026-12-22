import { getTranslations } from "next-intl/server";

import ArchiveBlock from "@/components/blocks/archive";
import GalleryBlock from "@/components/blocks/gallery";
import ProductDescription from "@/components/shop/product/product-description";
import ProductReviews from "@/components/shop/product/review";
import type { ProductSinglePage } from "@/lib/core/types/types";

export default async function ProductPage({
  product,
}: {
  product: ProductSinglePage;
}) {
  const t = await getTranslations("product");

  return (
    <div className="container pt-5 pb-section lg:pt-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <GalleryBlock
          images={product.gallery ?? []}
          id={`product-${product.id}`}
          title={product.title}
          variant="product"
        />
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductDescription product={product} />
        </div>
      </div>

      {product.relatedProducts?.length ? (
        <section className="mt-section">
          <h2 className="section-title mb-8">{t("relatedProducts")}</h2>
          <ArchiveBlock
            items={product.relatedProducts}
            displayMode="autoScroll"
          />
        </section>
      ) : null}

      <ProductReviews reviews={product.reviews} productId={product.id} />
    </div>
  );
}
