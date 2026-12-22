import { getTranslations } from "next-intl/server";

import ArchiveBlock from "@/components/blocks/archive";
import Faq from "@/components/ui/faq";
import RichText from "@/components/ui/rich-text";
import type { Product } from "@/payload-types";

type Props = {
  title: string;
  description: Product["description"];
  products: Product[];
  faqs?: Product["faqs"];
};

export default async function CategoryPage({
  title,
  description,
  products,
  faqs,
}: Props) {
  const t = await getTranslations("general");

  return (
    <div className="container pt-8 pb-section lg:pt-14">
      <header className="mb-8 max-w-3xl lg:mb-10">
        <h1 className="page-title">{title}</h1>
        {description ? (
          <RichText
            data={description}
            enableGutter={false}
            className="mx-0 mt-4 max-w-2xl text-lg text-muted-foreground [&_li]:text-muted-foreground [&_p]:text-muted-foreground"
          />
        ) : null}
      </header>

      <h2 className="sr-only">{t("products")}</h2>
      {products.length ? (
        <p className="mb-6 border-b border-border pb-4 text-sm font-medium text-muted-foreground tabular-nums">
          {t("productsCount", { count: products.length })}
        </p>
      ) : null}
      <ArchiveBlock items={products} />

      <Faq
        faqs={faqs}
        subject={title}
        className="mx-auto mt-section max-w-3xl [&>h2]:section-title [&>h2]:mb-6"
      />
    </div>
  );
}
