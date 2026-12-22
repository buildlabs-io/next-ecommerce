import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { getPayload as initPayload, type PayloadRequest } from "payload";

import {
  buildProductPurchaseSectionData,
  getPrimaryCategory,
} from "@/lib/core/adapter";
import BaseDal, {
  combineVariantData,
  pickRelatedProducts,
} from "@/lib/core/dal/base-dal";
import {
  type CategoryDetail,
  type SitemapData,
  type SitemapItem,
  AppConst,
  CollectionName,
  type CombinedVariantData,
  type ProductSinglePage,
  type ResolvedPage,
} from "@/lib/core/types/types";
import { getRevalidateTag } from "@/lib/core/util";
import configPromise from "@payload-config";
import type {
  Category,
  Page,
  Product,
  Review,
  SeoMedia,
  SiteSetting,
  User,
  Variant,
  VariantOption,
  VariantType,
} from "@/lib/core/types/payload-types";

type PayloadInstance = Awaited<ReturnType<typeof initPayload>>;
type PayloadFindArgs = Parameters<PayloadInstance["find"]>[0];
type PayloadFindGlobalArgs = Parameters<PayloadInstance["findGlobal"]>[0];

type PayloadQueryOptions = {
  tag: string;
  tags?: string[];
  cache?: boolean;
};

type PayloadFindOptions = PayloadQueryOptions & {
  collection: PayloadFindArgs["collection"];
  params: Omit<PayloadFindArgs, "collection">;
};

type PayloadGlobalOptions = PayloadQueryOptions & {
  params: PayloadFindGlobalArgs;
};

export default class Queries extends BaseDal {
  private static instance: PayloadInstance | null = null;

  private static async getPayload() {
    if (!Queries.instance) {
      Queries.instance = await initPayload({ config: configPromise });
    }

    return Queries.instance;
  }

  private static cache<T>(fn: () => Promise<T>, key: string, tags: string[]) {
    return unstable_cache(fn, [key], {
      revalidate: false,
      tags: tags.map(getRevalidateTag),
    });
  }

  private static async runPayloadFind<T>({
    collection,
    params,
    tag,
    tags = [],
    cache = true,
  }: PayloadFindOptions): Promise<T[]> {
    if (!cache) {
      const payload = await Queries.getPayload();
      const res = await payload.find({
        collection,
        ...params,
      });

      return res.docs as T[];
    }

    return Queries.cache(
      async () => {
        const payload = await Queries.getPayload();
        const res = await payload.find({
          collection,
          ...params,
        });

        return res.docs as T[];
      },
      `${collection}-${tag}-${JSON.stringify(params)}`,
      [tag, ...tags],
    )();
  }

  private static async runPayloadGlobal<T>({
    params,
    tag,
    tags = [],
    cache = true,
  }: PayloadGlobalOptions): Promise<T> {
    if (!cache) {
      const payload = await Queries.getPayload();
      return (await payload.findGlobal(params)) as T;
    }

    return Queries.cache(
      async () => {
        const payload = await Queries.getPayload();
        return (await payload.findGlobal(params)) as T;
      },
      `global-${tag}-${JSON.stringify(params)}`,
      [tag, ...tags],
    )();
  }

  static async queryCurrentUser(req: Request): Promise<User | null> {
    try {
      const payload = await Queries.getPayload();

      const user = await payload.auth({
        req: req as unknown as PayloadRequest,
        headers: req.headers,
      });

      return (user?.user as User) ?? null;
    } catch {
      return null;
    }
  }

  private static async queryBySlug<T>(
    collection: CollectionName,
    slug: string,
    depth: number,
    select?: Record<string, true>,
    additionalTags?: string[],
  ): Promise<T | null> {
    const { isEnabled: draft } = await draftMode();

    const docs = await Queries.runPayloadFind<T>({
      collection,
      tag: `${collection}-${slug}`,
      tags: additionalTags,
      cache: !draft,
      params: {
        depth,
        draft,
        overrideAccess: draft,
        limit: 1,
        pagination: false,
        where: {
          and: [
            { slug: { equals: slug } },
            ...(draft ? [] : [{ _status: { equals: "published" } }]),
          ],
        },
        ...(select ? { select } : {}),
      },
    });

    return docs[0] ?? null;
  }

  /**
   * Variants, their options and the variant types, keyed off the product alone, so the three
   * reads run at once instead of each waiting for the one before.
   */
  private static async queryCombinedVariantData(
    product: Pick<Product, "id" | "variantTypes">,
    tag: string,
    draft: boolean,
  ): Promise<CombinedVariantData> {
    const typeIds = (product.variantTypes ?? []).map((type) =>
      String(typeof type === "object" ? type.id : type),
    );

    if (!typeIds.length) {
      return null;
    }

    const [variants, options, variantTypes] = await Promise.all([
      Queries.runPayloadFind<Variant>({
        collection: "variants",
        tag,
        cache: !draft,
        params: {
          depth: 0,
          limit: 500,
          pagination: false,
          where: { product: { equals: product.id } },
          select: {
            inventory: true,
            priceInUSD: true,
            priceInUSDEnabled: true,
            originalPriceInUSD: true,
            options: true,
          },
        },
      }),
      Queries.runPayloadFind<VariantOption>({
        collection: "variantOptions",
        tag,
        cache: !draft,
        params: {
          depth: 0,
          limit: 500,
          pagination: false,
          where: { variantType: { in: typeIds } },
          select: {
            _variantOptions_options_order: true,
            label: true,
            swatch: true,
            variantType: true,
            value: true,
          },
        },
      }),
      Queries.runPayloadFind<VariantType>({
        collection: "variantTypes",
        tag,
        cache: !draft,
        params: {
          depth: 0,
          limit: 200,
          pagination: false,
          where: { id: { in: typeIds } },
          select: {
            label: true,
            selectorStyle: true,
          },
        },
      }),
    ]);

    return combineVariantData(variants, options, variantTypes);
  }

  static async queryAllProducts(): Promise<Product[]> {
    const products = await Queries.runPayloadFind<Product>({
      collection: CollectionName.products,
      tag: AppConst.CACHE_TAG_BOOTSTRAP,
      params: {
        draft: false,
        overrideAccess: false,
        limit: 0,
        pagination: false,
        sort: "-updatedAt",
        depth: 0,
        where: {
          _status: { equals: "published" },
        },
        select: {
          title: true,
          slug: true,
          meta: true,
          categories: true,
          priceInUSD: true,
          originalPriceInUSD: true,
        },
      },
    });

    return Queries.resolveProductMedia(products, (ids) =>
      Queries.runPayloadFind<SeoMedia>({
        collection: "seo-media",
        tag: AppConst.CACHE_TAG_BOOTSTRAP,
        params: {
          depth: 0,
          limit: 0,
          pagination: false,
          where: {
            id: { in: ids },
          },
        },
      }),
    );
  }

  private static async queryRelatedProducts(
    productId: number,
    tag: string,
    draft: boolean,
  ): Promise<Product[]> {
    const [doc] = await Queries.runPayloadFind<{
      relatedProducts?: number[];
    }>({
      collection: CollectionName.products,
      tag,
      cache: !draft,
      params: {
        depth: 0,
        draft,
        overrideAccess: draft,
        limit: 1,
        pagination: false,
        where: { id: { equals: productId } },
        select: { relatedProducts: true },
      },
    });

    return pickRelatedProducts(doc?.relatedProducts, () =>
      Queries.queryAllProducts(),
    );
  }

  static async queryProductBySlug(
    slug: string,
  ): Promise<ProductSinglePage | null> {
    const product = await Queries.queryBySlug<Omit<Product, "slug">>(
      CollectionName.products,
      slug,
      1,
      {
        title: true,
        description: true,
        updatedAt: true,
        meta: true,
        gallery: true,
        priceInUSD: true,
        originalPriceInUSD: true,
        inventory: true,
        faqs: true,
        reviews: true,
        enableVariants: true,
        variantTypes: true,
        categories: true,
      },
    );

    if (!product) {
      return null;
    }

    const tag = `${CollectionName.products}-${slug}`;
    const { isEnabled: draft } = await draftMode();

    // Related products and variant data both need only the product: read them side by side.
    const [relatedProducts, combined] = await Promise.all([
      Queries.queryRelatedProducts(product.id, tag, draft),
      product.enableVariants
        ? Queries.queryCombinedVariantData(product, tag, draft)
        : null,
    ]);

    return {
      id: product.id,
      title: product.title,
      description: product.description,
      updatedAt: product.updatedAt,
      meta: product.meta,
      gallery: product.gallery,
      faqs: product.faqs,
      relatedProducts,
      reviews: product.reviews?.docs as Review[],
      category: getPrimaryCategory(product.categories),
      purchase_section: buildProductPurchaseSectionData(product, combined),
    };
  }

  static async queryCategoryBySlug(
    slug: string,
  ): Promise<CategoryDetail | null> {
    const category = await Queries.queryBySlug<CategoryDetail>(
      CollectionName.category,
      slug,
      1,
      {
        title: true,
        description: true,
        meta: true,
        updatedAt: true,
        faqs: true,
      },
    );

    return category;
  }

  static async queryPageBySlug(slug: string): Promise<ResolvedPage | null> {
    const page = await Queries.queryBySlug<Omit<Page, "slug">>(
      CollectionName.pages,
      slug,
      1,
      {
        title: true,
        hero: true,
        layout: true,
        meta: true,
        updatedAt: true,
      },
      [AppConst.CACHE_TAG_BOOTSTRAP],
    );

    return page ? Queries.resolvePageLayout(page) : null;
  }

  static fetchArchivePages(): Promise<Page[]> {
    return Queries.runPayloadFind<Page>({
      collection: CollectionName.pages,
      tag: AppConst.CACHE_TAG_BOOTSTRAP,
      params: {
        depth: 1,
        draft: false,
        overrideAccess: false,
        limit: 0,
        pagination: false,
        sort: "-updatedAt",
        where: { _status: { equals: "published" } },
        select: {
          title: true,
          slug: true,
          meta: true,
        },
      },
    });
  }

  static fetchArchiveCategories(): Promise<Category[]> {
    return Queries.runPayloadFind<Category>({
      collection: CollectionName.category,
      tag: AppConst.CACHE_TAG_BOOTSTRAP,
      params: {
        depth: 1,
        draft: false,
        overrideAccess: false,
        limit: 0,
        pagination: false,
        sort: "title",
        where: { _status: { equals: "published" } },
        select: {
          title: true,
          slug: true,
          meta: true,
        },
      },
    });
  }

  private static async fetchSlugs(
    collection: CollectionName,
  ): Promise<SitemapItem[]> {
    return Queries.runPayloadFind<SitemapItem>({
      collection,
      tag: AppConst.CACHE_TAG_SITEMAP,
      params: {
        draft: false,
        overrideAccess: false,
        limit: 0,
        pagination: false,
        sort: "-updatedAt",
        depth: 0,
        where: {
          _status: { equals: "published" },
        },
        select: {
          slug: true,
          updatedAt: true,
        },
      },
    });
  }

  static async querySitemapData(): Promise<SitemapData> {
    const [products, categories, pages] = await Promise.all([
      Queries.fetchSlugs(CollectionName.products),
      Queries.fetchSlugs(CollectionName.category),
      Queries.fetchSlugs(CollectionName.pages),
    ]);

    return {
      products,
      categories,
      pages,
    };
  }

  static querySiteSettings(): Promise<SiteSetting> {
    return Queries.runPayloadGlobal<SiteSetting>({
      tag: "site-settings",
      params: {
        slug: "site-settings",
        depth: 2,
      },
    });
  }
}
