import CmsLink from "@/components/shared/cms-link";
import RichText from "@/components/ui/rich-text";
import type { CallToActionBlock as CallToActionBlockProps } from "@/payload-types";

/** A dark panel in both themes: the one place on a page that asks for contact. */
export default function CallToActionBlock({
  richText,
  links,
}: CallToActionBlockProps) {
  return (
    <section
      data-theme="dark"
      className="flex min-w-0 flex-col gap-6 rounded-3xl border border-border bg-card p-7 text-foreground sm:p-10 md:flex-row md:items-center md:justify-between md:p-12"
    >
      {richText ? (
        <RichText
          data={richText}
          disableIndent
          enableGutter={false}
          className="section-intro mx-0 max-w-2xl [&_h2]:text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] [&_p]:mb-0"
        />
      ) : null}

      {links?.length ? (
        <div className="flex shrink-0 flex-wrap gap-3">
          {links.map(({ link, id }, index) => (
            <CmsLink
              key={id ?? index}
              link={link}
              className="h-auto min-h-12 max-w-full whitespace-normal px-7 py-3 text-center text-base"
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
