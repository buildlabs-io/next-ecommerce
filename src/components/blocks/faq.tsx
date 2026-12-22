import Faq from "@/components/ui/faq";
import type { FaqBlock as FaqBlockProps } from "@/payload-types";

export default function FaqBlock({ faqs, title }: FaqBlockProps) {
  return (
    <Faq
      faqs={faqs}
      subject={title}
      heading={title}
      className="mx-auto w-full max-w-3xl [&>h2]:section-title [&>h2]:mb-6"
    />
  );
}
