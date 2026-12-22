import { notFound } from "next/navigation";

import { JsonLdViewScript } from "@/components/shared/elements-ssr";
import CategoryPage from "@/components/shop/category";
import DAL from "@/lib/core/dal";
import { CollectionName } from "@/lib/core/types/types";
import { getDecodedSlug } from "@/lib/core/util";
import { buildMetadataByModel } from "@/lib/seo/metadata";
import type { PropsSlug } from "@/lib/core/types/types";
import type { Metadata } from "next";

export const dynamic = "force-static";

// Built ahead of time; a save in the admin refreshes the page through its cache tag.
export async function generateStaticParams() {
  const { categories } = await DAL.querySitemapData();
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PropsSlug): Promise<Metadata> {
  const slug = await getDecodedSlug(params);

  const category = await DAL.queryCategoryBySlug(slug);
  if (!category) return { robots: "noindex" };
  return buildMetadataByModel(CollectionName.category, category, slug);
}

export default async function PageCategory({ params }: PropsSlug) {
  const slug = await getDecodedSlug(params);
  // Independent of each other: both start at once.
  const [category, products] = await Promise.all([
    DAL.queryCategoryBySlug(slug),
    DAL.queryAllProducts(),
  ]);
  if (!category) return notFound();

  const categoryId = String(category.id);
  const filtered = products.filter((product) =>
    (product.categories ?? []).some(
      (entry) =>
        String(typeof entry === "object" ? entry.id : entry) === categoryId,
    ),
  );

  return (
    <>
      <JsonLdViewScript
        collection={CollectionName.category}
        entity={category}
        products={filtered}
        slug={slug}
      />

      <CategoryPage
        title={category.title}
        description={category.description}
        products={filtered}
        faqs={category.faqs}
      />
    </>
  );
}
