import NextImage from "next/image";

import { cn, getSizedVariant, resolveMediaUrl } from "@/lib/core/util";
import type { MediaVariant, UploadMedia } from "@/lib/core/util";

const breakpoints = {
  l: 1440,
  m: 1024,
  s: 768,
};

interface Props {
  /**
   * Replaces the media's own alt text: "" where the image only repeats a title shown next to it,
   * or a description where the media has none.
   */
  alt?: string;
  className?: string;
  fill?: boolean;
  height?: number;
  imgClassName?: string;
  priority?: boolean;
  resource: UploadMedia;
  size?: string;
  variant?: MediaVariant;
  videoClassName?: string;
  width?: number;
}

const MediaImage = ({
  alt,
  fill,
  height: heightFromProps,
  imgClassName,
  priority,
  resource,
  size: sizeFromProps,
  variant,
  width: widthFromProps,
}: Props) => {
  const sizedResource = getSizedVariant(resource, variant);
  const width =
    widthFromProps ?? sizedResource?.width ?? resource.width ?? undefined;
  const height =
    heightFromProps ?? sizedResource?.height ?? resource.height ?? undefined;
  const sizes =
    sizeFromProps ??
    Object.values(breakpoints)
      .map((value) => `(max-width: ${value}px) ${value}px`)
      .join(", ");
  return (
    <NextImage
      alt={alt ?? (resource.alt || "")}
      className={cn(imgClassName)}
      fill={fill}
      height={!fill ? height : undefined}
      width={!fill ? width : undefined}
      src={resolveMediaUrl(resource, variant)}
      sizes={sizes}
      // The main image of the page: fetched first, never lazily.
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
    />
  );
};

const MediaVideo = ({ alt, resource, videoClassName }: Props) => (
  <video
    autoPlay
    controls
    loop
    muted
    playsInline
    className={cn(videoClassName)}
    aria-label={alt || resource.alt || undefined}
  >
    <source src={resolveMediaUrl(resource)} type={resource.mimeType!} />
  </video>
);

export default function ImageVideo({ className, resource, ...rest }: Props) {
  if (!resource) {
    return <div className={cn(className)} />;
  }
  const isVideo = !!resource.mimeType?.includes("video");

  return (
    <div className={cn(className)}>
      {isVideo ? (
        <MediaVideo resource={resource} {...rest} />
      ) : (
        <MediaImage resource={resource} {...rest} />
      )}
    </div>
  );
}
