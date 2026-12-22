import Link from "next/link";
import { useTranslations } from "next-intl";

import appConfig from "@/lib/core/config";
import { RoutePath } from "@/lib/core/types/types";
import { cn } from "@/lib/core/util";
import { buttonClassName } from "@/lib/styles/button-styles";
import type { CallToActionBlock } from "@/payload-types";
import type { ReactNode } from "react";

type LinkData = NonNullable<
  NonNullable<CallToActionBlock["links"]>[number]["link"]
>;

const resolveHref = (link: LinkData): string | null => {
  if (link.type === "custom") {
    return link.url?.trim() || null;
  }

  const reference = link.reference;
  if (!reference || typeof reference.value !== "object") return null;

  const slug = reference.value.slug;
  if (typeof slug !== "string" || !slug) return null;

  if (reference.relationTo === "pages") {
    return `/${slug === appConfig.HOME_SLUG ? "" : slug}`;
  }
  if (reference.relationTo === "products") {
    return `/${RoutePath.product}/${slug}`;
  }

  return `/${RoutePath.category}/${slug}`;
};

export default function CmsLink({
  link,
  className,
  appearance,
  children,
}: {
  link: LinkData;
  className?: string;
  /** "link": a small underlined text link; "plain": only the given classes; none: a button from the CMS settings. */
  appearance?: "link" | "plain";
  children?: ReactNode;
}) {
  const t = useTranslations("general");
  const href = resolveHref(link);
  if (!href) return null;

  const newTabProps = link.newTab
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
  // A link that opens a new tab says so to screen readers, whose users would otherwise lose their place.
  const newTabNote = link.newTab ? ` ${t("opensInNewTab")}` : "";
  const ariaLabel = children ? `${link.label}${newTabNote}` : undefined;
  const content = (
    <>
      {children ?? link.label}
      {newTabNote && !children ? (
        <span className="sr-only">{newTabNote}</span>
      ) : null}
    </>
  );
  const classNames =
    appearance === "plain"
      ? className
      : appearance === "link"
        ? cn("inline-flex items-center text-sm hover:underline", className)
        : buttonClassName({
            variant: link.appearance === "outline" ? "outline" : "default",
            className,
          });

  if (!href.startsWith("/")) {
    return (
      <a
        href={href}
        className={classNames}
        aria-label={ariaLabel}
        {...newTabProps}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={classNames}
      aria-label={ariaLabel}
      {...newTabProps}
    >
      {content}
    </Link>
  );
}
