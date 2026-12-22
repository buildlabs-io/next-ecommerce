import { notFound } from "next/navigation";

import { JsonLdViewScript } from "@/components/shared/elements-ssr";
import ProductPage from "@/components/shop/product";
import DAL from "@/lib/core/dal";
import { CollectionName } from "@/lib/core/types/types";
import { getDecodedSlug } from "@/lib/core/util";
import { buildMetadataByModel } from "@/lib/seo/metadata";
import type { PropsSlug } from "@/lib/core/types/types";
import type { Metadata } from "next";

export const dynamic = "force-static";

// Built ahead of time; a save in the admin refreshes the page through its cache tag.
export async function generateStaticParams() {
  const { products } = await DAL.querySitemapData();
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PropsSlug): Promise<Metadata> {
  const slug = await getDecodedSlug(params);

  const product = await DAL.queryProductBySlug(slug);
  if (!product) {
    return { robots: "noindex" };
  }
  return buildMetadataByModel(CollectionName.products, product, slug);
}

export default async function PageProduct({ params }: PropsSlug) {
  const slug = await getDecodedSlug(params);

  const product = await DAL.queryProductBySlug(slug);
  if (!product) return notFound();
  return (
    <>
      <JsonLdViewScript
        collection={CollectionName.products}
        entity={product}
        slug={slug}
      />
      <ProductPage product={product} />
    </>
  );
}
