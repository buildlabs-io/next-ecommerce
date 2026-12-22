import GridOrAutoScroll from "@/components/shared/grid-or-auto-scroll";
import RichText from "@/components/ui/rich-text";
import { RoutePath } from "@/lib/core/types/types";
import { cn } from "@/lib/core/util";
import type { ResolvedArchiveBlock } from "@/lib/core/types/types";

type ArchiveBlockProps = Pick<ResolvedArchiveBlock, "items"> &
  Partial<
    Pick<
      ResolvedArchiveBlock,
      "contentType" | "displayMode" | "introAlignment" | "introContent"
    >
  > & {
    gridClassName?: string;
  };

export default function ArchiveBlock({
  contentType = RoutePath.product,
  displayMode = "grid",
  gridClassName,
  introAlignment = "center",
  introContent,
  items,
}: ArchiveBlockProps) {
  return (
    <section className="min-w-0">
      {introContent ? (
        <RichText
          data={introContent}
          disableIndent
          enableGutter={false}
          className={cn(
            "section-intro mb-8 sm:mb-10",
            introAlignment === "center" ? "mx-auto max-w-3xl text-center" : "",
          )}
        />
      ) : null}

      <GridOrAutoScroll
        models={items}
        route={contentType as RoutePath}
        displayMode={displayMode}
        gridClassName={gridClassName}
      />
    </section>
  );
}
