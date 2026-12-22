import CmsLink from "@/components/shared/cms-link";
import { cn } from "@/lib/core/util";
import type {
  FooterIconsBlock as FooterIconsBlockProps,
  HeaderIconsBlock as HeaderIconsBlockProps,
} from "@/payload-types";

// The store speaks in ink and signal red, so every color picked in the admin lands on one of
// three looks: plain, solid ink, or a red tint. Brand colors of other sites stay out of the page.
const PLAIN =
  "border-border bg-background text-foreground hover:border-foreground/40 hover:bg-accent";

const COLOR_CLASSES = {
  neutral: PLAIN,
  black: "border-primary bg-primary text-primary-foreground hover:opacity-88",
  blue: PLAIN,
  green: PLAIN,
  rose: "border-brand/25 bg-brand/8 text-brand hover:border-brand/50",
  amber: PLAIN,
  violet: PLAIN,
} as const;

export default function FooterIconsBlock({
  title,
  items,
  variant = "footer",
}: (FooterIconsBlockProps | HeaderIconsBlockProps) & {
  variant?: "header" | "footer";
}) {
  if (!items?.length) return null;

  return (
    <div
      data-block-type={variant === "header" ? "headerIcons" : "footerIcons"}
      className="flex min-w-0 flex-col gap-4"
    >
      {title && variant === "footer" ? (
        <h2 className="font-bold">{title}</h2>
      ) : null}

      <div
        className={cn(
          "flex flex-wrap items-center",
          variant === "header" ? "gap-0.5" : "gap-2",
        )}
      >
        {(items ?? []).map((item, index) => {
          if (!item.svg?.viewBox || !item.svg.path || !item.link) return null;

          return (
            <CmsLink
              key={item.id ?? index}
              link={item.link}
              appearance="plain"
              className={
                // In the header they match the search, theme and cart buttons beside them.
                variant === "header"
                  ? "icon-button"
                  : cn(
                      "flex size-11 items-center justify-center rounded-full border transition-[background-color,border-color,opacity,scale] duration-150 ease-(--ease-out-strong) motion-safe:active:scale-[0.94]",
                      COLOR_CLASSES[item.color ?? "neutral"],
                    )
              }
            >
              <svg
                aria-hidden="true"
                className="size-5 fill-current"
                viewBox={item.svg.viewBox}
              >
                <path d={item.svg.path} />
              </svg>
            </CmsLink>
          );
        })}
      </div>
    </div>
  );
}
