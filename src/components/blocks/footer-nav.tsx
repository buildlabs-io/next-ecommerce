import CmsLink from "@/components/shared/cms-link";
import type { FooterNavBlock as FooterNavBlockProps } from "@/payload-types";

export default function FooterNavBlock({ title, links }: FooterNavBlockProps) {
  return (
    <nav
      data-block-type="footerNav"
      aria-label={title ?? undefined}
      className="flex min-w-0 flex-col gap-4"
    >
      {title ? <h2 className="font-bold">{title}</h2> : null}

      {/* Rows a finger can tell apart: 44px apart on touch screens. */}
      <ul className="flex flex-col gap-2.5 pointer-coarse:gap-5">
        {(links ?? []).map(({ link, id }, index) => (
          <li key={id ?? index}>
            <CmsLink
              link={link}
              appearance="plain"
              className="touch-target text-muted-foreground transition-colors hover:text-foreground"
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
