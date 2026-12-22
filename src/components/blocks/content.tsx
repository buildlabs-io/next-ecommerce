import CmsLink from "@/components/shared/cms-link";
import RichText from "@/components/ui/rich-text";
import { cn } from "@/lib/core/util";
import type { ContentBlock as ContentBlockProps } from "@/payload-types";

const columnClasses: Record<
  NonNullable<ContentBlockProps["columns"]>[number]["size"],
  string
> = {
  full: "col-span-12",
  half: "col-span-12 md:col-span-6",
  oneThird: "col-span-12 md:col-span-4",
  twoThirds: "col-span-12 md:col-span-8",
};

export default function ContentBlock({ columns }: ContentBlockProps) {
  if (!columns?.length) return null;

  return (
    <section
      data-block-type="content"
      className="grid min-w-0 grid-cols-12 gap-y-6 md:gap-x-8"
    >
      {columns.map((column, index) => (
        <div
          key={column.id ?? index}
          className={cn(
            "min-w-0 flex flex-col gap-5",
            columnClasses[column.size],
          )}
        >
          {column.richText ? (
            <RichText
              data={column.richText}
              disableIndent
              enableGutter={false}
              className="section-intro check-list max-w-none [&_li]:my-2.5 [&_ul]:list-none [&_ul]:ps-0 sm:[&_ul]:ps-0 md:[&_ul]:grid md:[&_ul]:grid-cols-2 md:[&_ul]:gap-x-10"
            />
          ) : null}

          {column.enableLink && column.link ? (
            <div className="min-w-0">
              <CmsLink
                link={column.link}
                className="h-auto min-h-11 max-w-full whitespace-normal py-2.5 text-center"
              />
            </div>
          ) : null}
        </div>
      ))}
    </section>
  );
}
