import { Search as SearchIcon, SearchX, WifiOff, X } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import ImageVideo from "@/components/shared/image-video";
import { EmptyState } from "@/components/ui/message";
import Price from "@/components/ui/price";
import { getProductPricing } from "@/lib/core/adapter";
import appConfig from "@/lib/core/config";
import { RoutePath } from "@/lib/core/types/types";
import type { Product } from "@/lib/core/types/payload-types";

const RESULTS = 8;

type Result = Pick<
  Product,
  "id" | "title" | "slug" | "meta" | "priceInUSD" | "originalPriceInUSD"
>;

/** Published products whose title has every word typed; with no words, the newest ones. */
const fetchProducts = async (query: string) => {
  const params = new URLSearchParams({
    limit: String(RESULTS),
    depth: "1",
    sort: "-updatedAt",
    "where[and][0][_status][equals]": "published",
    "select[title]": "true",
    "select[slug]": "true",
    "select[meta]": "true",
    "select[priceInUSD]": "true",
    "select[originalPriceInUSD]": "true",
  });
  query
    .split(/\s+/)
    .filter(Boolean)
    .forEach((word, index) =>
      params.set(`where[and][${index + 1}][title][like]`, word),
    );

  const res = await fetch(`${appConfig.SERVER_URL}/api/products?${params}`);
  if (!res.ok) throw new Error(String(res.status));
  return ((await res.json()) as { docs: Result[] }).docs;
};

// One request per query for the visit: reopening the dialog, or typing a word again, answers at
// once. A failed request is forgotten, so the next try asks again.
const answers = new Map<string, Promise<Result[]>>();
const searchProducts = (query: string) => {
  let answer = answers.get(query);
  if (!answer) {
    answer = fetchProducts(query).catch((error: unknown) => {
      answers.delete(query);
      throw error;
    });
    answers.set(query, answer);
  }
  return answer;
};

/** Loaded on first use. A modal dialog: the browser keeps the focus in it, and Escape closes it. */
export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations("general");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  // null while the first answer is on its way; "error" when the request failed.
  const [results, setResults] = useState<Result[] | "error" | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // Spaces around the words change nothing, so they start no new search.
  const words = query.trim();
  useEffect(() => {
    let current = true;
    const timer = setTimeout(
      () =>
        searchProducts(words)
          .then((docs) => {
            if (current) setResults(docs);
          })
          .catch(() => {
            if (current) setResults("error");
          }),
      words && !answers.has(words) ? 180 : 0,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [words]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={t("searchProducts")}
      className="search-dialog"
      onClose={onClose}
      // A click on the dialog itself is a click on its backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      {/* The field has no outline of its own: the bar under it marks the focus. */}
      <div className="flex items-center gap-3 border-b border-border ps-5 pe-3 transition-colors focus-within:border-foreground/50">
        <SearchIcon
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground"
        />
        <input
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchProducts")}
          aria-controls="search-results"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-16 min-w-0 flex-1 bg-transparent text-lg placeholder:text-muted-foreground focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="button"
          aria-label={t("close")}
          onClick={() => dialogRef.current?.close()}
          className="icon-button"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Read out once per answer, instead of every result in the list. */}
      <p role="status" className="sr-only">
        {results === null
          ? t("loading")
          : results === "error"
            ? t("searchError")
            : t("resultsCount", { count: results.length })}
      </p>

      <div
        id="search-results"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
      >
        {results === null ? (
          <div className="animate-pulse p-1" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <div className="size-14 shrink-0 rounded-xl bg-muted" />
                <div className="h-4 flex-1 rounded-lg bg-muted" />
                <div className="h-4 w-12 rounded-lg bg-muted" />
              </div>
            ))}
          </div>
        ) : results === "error" ? (
          <EmptyState
            icon={<WifiOff />}
            title={t("searchError")}
            description={t("searchErrorDescription")}
            className="py-12"
          />
        ) : results.length ? (
          <>
            {!words ? (
              <p className="px-3 pt-2 pb-1 text-sm font-semibold text-muted-foreground">
                {t("latestProducts")}
              </p>
            ) : null}
            <ul>
              {results.map((product) => {
                const { price, originalPrice } = getProductPricing(product);
                return (
                  <li key={product.id}>
                    <Link
                      href={`/${RoutePath.product}/${product.slug}`}
                      onClick={() => dialogRef.current?.close()}
                      className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-accent focus-visible:bg-accent"
                    >
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-card">
                        {typeof product.meta?.image === "object" &&
                        product.meta.image ? (
                          <ImageVideo
                            resource={product.meta.image}
                            alt=""
                            variant="card"
                            fill
                            size="56px"
                            imgClassName="object-cover"
                          />
                        ) : null}
                      </div>
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {product.title}
                      </span>
                      {typeof price === "number" ? (
                        <span className="flex shrink-0 flex-col items-end text-sm leading-tight">
                          <Price
                            amount={price}
                            as="span"
                            data-price
                            className={
                              originalPrice !== undefined
                                ? "font-bold text-brand"
                                : "font-semibold"
                            }
                          />
                          {originalPrice !== undefined ? (
                            <Price
                              amount={originalPrice}
                              as="span"
                              data-price
                              className="text-xs text-muted-foreground line-through"
                            />
                          ) : null}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <EmptyState
            icon={<SearchX />}
            title={t("noMatch")}
            description={t("noMatchDescription")}
            className="py-12"
          />
        )}
      </div>
    </dialog>
  );
}
