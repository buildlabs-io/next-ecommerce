import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { JsonLd } from "@/components/shared/elements-ssr";
import { cn } from "@/lib/core/util";
import { generateJsonLdFaq } from "@/lib/seo/jsonld";
import type { FaqItem } from "@/lib/core/types/types";

/**
 * Questions that open in place, with their FAQ structured data.
 * `subject` names what they are about (a product, a category) in that data; the heading is `heading` or "FAQ".
 */
export default async function Faq({
  faqs,
  subject,
  heading,
  className,
}: {
  faqs?: FaqItem[] | null;
  subject: string;
  heading?: string | null;
  className?: string;
}) {
  if (!faqs?.length) return null;
  const t = await getTranslations("general");
  const title = heading || t("faq");
  const headingId = `faq-${String(subject).replace(/[^\p{L}\p{N}_-]/gu, "-")}`;

  return (
    <section aria-labelledby={headingId} className={cn("min-w-0", className)}>
      <JsonLd data={generateJsonLdFaq(faqs, subject)} />
      <h2 id={headingId} className="mb-2 text-xl font-bold text-balance">
        {title}
      </h2>
      <div className="divide-y divide-border border-b border-border">
        {faqs.map((item, index) => (
          <details key={index} className="faq-item group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4.5 font-semibold [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 wrap-break-word">{item.question}</span>
              <Plus
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
              />
            </summary>
            <p className="pb-5 leading-relaxed wrap-break-word text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
