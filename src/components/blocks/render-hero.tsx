import CmsLink from "@/components/shared/cms-link";
import ImageVideo from "@/components/shared/image-video";
import RichText from "@/components/ui/rich-text";
import { cn } from "@/lib/core/util";
import type { Media, Page } from "@/payload-types";

type HeroProps = Page["hero"];

const HeroLinks = ({
  links,
  className = "justify-center",
}: Pick<HeroProps, "links"> & { className?: string }) => {
  if (!links?.length) return null;

  return (
    <div
      className={cn("mt-8 flex min-w-0 max-w-full flex-wrap gap-3", className)}
    >
      {links.map(({ link, id }, index) => (
        <CmsLink
          key={id ?? index}
          link={link}
          className="h-auto min-h-12 max-w-full whitespace-normal px-7 py-3 text-center text-base"
        />
      ))}
    </div>
  );
};

const HighImpactHero = ({ links, media, richText }: HeroProps) => (
  // Always dark: the text sits on a photo.
  <section
    data-theme="dark"
    className="relative isolate flex min-h-[min(78svh,44rem)] min-w-0 items-end overflow-hidden bg-background text-foreground sm:items-center"
  >
    {media && typeof media === "object" ? (
      <ImageVideo
        resource={media as Media}
        fill
        priority
        size="100vw"
        className="absolute inset-0 -z-10"
        imgClassName="object-cover"
        videoClassName="h-full w-full object-cover"
      />
    ) : null}
    {/* The dark page color over the photo, deepest where the text sits. */}
    <div className="absolute inset-0 -z-10 bg-linear-to-t from-background/92 via-background/55 via-55% to-background/35" />

    <div className="container min-w-0 py-16 sm:py-24">
      <div className="mx-auto min-w-0 max-w-3xl text-center">
        {richText ? (
          <RichText
            data={richText}
            disableIndent
            enableGutter={false}
            className="hero-text is-display"
          />
        ) : null}
        <HeroLinks links={links} />
      </div>
    </div>
  </section>
);

const MediumImpactHero = ({ links, media, richText }: HeroProps) => (
  <section className="container grid min-w-0 items-center gap-10 py-12 md:grid-cols-2 md:py-20">
    <div className="min-w-0">
      {richText ? (
        <RichText
          data={richText}
          disableIndent
          enableGutter={false}
          className="hero-text"
        />
      ) : null}
      <HeroLinks links={links} className="justify-start" />
    </div>

    {media && typeof media === "object" ? (
      <ImageVideo
        resource={media as Media}
        className="relative aspect-4/3 min-w-0 overflow-hidden rounded-3xl bg-card"
        fill
        priority
        size="(max-width: 768px) 100vw, 50vw"
        imgClassName="object-cover"
        videoClassName="h-full w-full object-cover"
      />
    ) : null}
  </section>
);

const LowImpactHero = ({ links, richText }: HeroProps) => (
  <section className="container min-w-0 py-12 md:py-20">
    <div className="mx-auto min-w-0 max-w-3xl text-center">
      {richText ? (
        <RichText
          data={richText}
          disableIndent
          enableGutter={false}
          className="hero-text"
        />
      ) : null}
      <HeroLinks links={links} />
    </div>
  </section>
);

export default function RenderHero(props: HeroProps) {
  switch (props.type) {
    case "highImpact":
      return <HighImpactHero {...props} />;
    case "mediumImpact":
      return <MediumImpactHero {...props} />;
    case "lowImpact":
      return <LowImpactHero {...props} />;
    case "none":
      return null;
  }
}
