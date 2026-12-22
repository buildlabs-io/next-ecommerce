import Script from "next/script";

import ImageVideo from "@/components/shared/image-video";
import appConfig from "@/lib/core/config";
import { cn } from "@/lib/core/util";
import type { GalleryMedia } from "@/payload-types";

export default function PhotoGallery({
  id,
  images,
  selectImageLabel,
  fallbackAlt,
  variant = "page",
}: {
  id: number | string;
  images: GalleryMedia[];
  selectImageLabel: string;
  /** For photos saved without alt text, such as a product's name. */
  fallbackAlt?: string | null;
  /** "product": wider, with the thumbnails in a column beside the photo on large screens. */
  variant?: "page" | "product";
}) {
  const isProduct = variant === "product";
  const canNavigate = images.length > 1;
  const galleryId = `gallery-${String(id).replace(/[^a-zA-Z0-9_-]/g, "-")}`;

  if (!images.length) return null;

  return (
    <div
      id={galleryId}
      data-gallery
      dir={appConfig.LOCAL.dir}
      className={cn(
        "mx-auto w-full",
        isProduct
          ? "max-w-xl lg:grid lg:max-w-none lg:grid-cols-[4.5rem_minmax(0,1fr)] lg:items-start lg:gap-4"
          : "max-w-120",
      )}
    >
      <style>{`
        ${images
          .map(
            (_, index) => `
              #${galleryId} .gallery-radio-${index}:checked ~ .gallery-dots .gallery-dot-${index} {
                width: 1.75rem;
                background-color: var(--foreground);
              }

              #${galleryId} .gallery-radio-${index}:checked ~ .gallery-thumbs .gallery-thumb-${index} {
                border-color: var(--foreground);
                                opacity: 1;
              }

              #${galleryId} .gallery-radio-${index}:focus-visible ~ .gallery-dots .gallery-dot-${index},
              #${galleryId} .gallery-radio-${index}:focus-visible ~ .gallery-thumbs .gallery-thumb-${index} {
                outline: 2px solid var(--ring);
                outline-offset: 2px;
              }
            `,
          )
          .join("\n")}

        @media (min-width: 640px) {
          ${images
            .map(
              (_, index) => `
                #${galleryId}-radio-${index}:checked ~ .gallery-viewport .gallery-track {
                  transform: translate3d(${appConfig.LOCAL.isRtl ? index * 100 : index * -100}%, 0, 0);
                }
              `,
            )
            .join("\n")}
        }
      `}</style>

      {images.map((image, index) => (
        <input
          key={`${image.id}-radio-${index}`}
          id={`${galleryId}-radio-${index}`}
          name={galleryId}
          type="radio"
          defaultChecked={index === 0}
          aria-label={`${selectImageLabel} ${index + 1}`}
          className={`gallery-radio gallery-radio-${index}`}
          data-gallery-radio
        />
      ))}

      <div
        dir={appConfig.LOCAL.dir}
        // Swiped on phones, so it can also take the keyboard focus to scroll.
        tabIndex={0}
        role="region"
        aria-label={selectImageLabel}
        className={cn(
          "gallery-viewport relative aspect-3/4 w-full snap-x snap-mandatory overflow-x-auto rounded-3xl bg-card scrollbar-none motion-safe:scroll-smooth sm:overflow-hidden [&::-webkit-scrollbar]:hidden",
          isProduct && "lg:col-start-2 lg:row-start-1",
        )}
        data-gallery-viewport
      >
        <div
          dir={appConfig.LOCAL.dir}
          className="gallery-track flex h-full w-full transition-transform duration-500 ease-(--ease-out-strong) motion-reduce:transition-none"
          data-gallery-track
        >
          {images.map((image, index) => (
            <div
              key={`${image.id}-slide-${index}`}
              className="gallery-slide relative h-full min-w-full snap-center"
              data-gallery-slide
            >
              <ImageVideo
                resource={image}
                alt={image.alt || fallbackAlt || undefined}
                variant="gallery"
                fill
                className="relative h-full w-full"
                imgClassName="object-cover"
                videoClassName="h-full w-full object-cover"
                priority={index === 0}
                size="(max-width: 640px) 100vw, 480px"
              />
            </div>
          ))}
        </div>
      </div>

      {canNavigate ? (
        // Visual only: the radio buttons above carry the same choice for keyboards and screen readers.
        <div
          aria-hidden="true"
          className="gallery-dots mt-4 flex justify-center gap-3 sm:hidden"
        >
          {images.map((image, index) => (
            <label
              key={`${image.id}-dot-${index}`}
              htmlFor={`${galleryId}-radio-${index}`}
              className={`gallery-dot gallery-dot-${index} h-2 w-2 cursor-pointer rounded-full bg-border transition-[width,background-color] duration-200 motion-reduce:transition-none`}
              data-gallery-select={index}
            />
          ))}
        </div>
      ) : null}

      {canNavigate ? (
        // Mouse targets only, like the dots: the radio buttons above carry the choice for keyboards and screen readers.
        <div
          aria-hidden="true"
          className={cn(
            // A row that scrolls when there are more than five; a column beside the photo on product pages.
            "gallery-thumbs mt-3 hidden gap-3 overflow-x-auto overscroll-contain scrollbar-none sm:flex [&::-webkit-scrollbar]:hidden",
            isProduct &&
              "lg:col-start-1 lg:row-start-1 lg:mt-0 lg:max-h-[calc(100dvh-8rem)] lg:flex-col lg:overflow-x-visible lg:overflow-y-auto",
          )}
        >
          {images.map((image, index) => (
            <label
              key={`${image.id}-thumbnail-${index}`}
              htmlFor={`${galleryId}-radio-${index}`}
              className={cn(
                `gallery-thumb gallery-thumb-${index}`,
                "group relative aspect-3/4 w-[calc((100%-3rem)/5)] shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 border-transparent bg-card opacity-65 transition-[opacity,border-color] duration-150 hover:opacity-100",
                isProduct && "lg:w-full",
              )}
              data-gallery-select={index}
            >
              <ImageVideo
                resource={image}
                alt=""
                variant="gallery"
                fill
                className="pointer-events-none relative h-full w-full"
                imgClassName="object-cover transition-transform duration-300 group-hover:scale-105"
                videoClassName="h-full w-full object-cover"
                size="144px"
              />
            </label>
          ))}
        </div>
      ) : null}

      {canNavigate ? (
        <Script id="gallery-scroll-sync" strategy="afterInteractive">{`
          (() => {
            const initializeGalleries = () => {
              document.querySelectorAll("[data-gallery]").forEach((gallery) => {
                if (gallery.dataset.galleryReady === "true") return;

                const viewport = gallery.querySelector("[data-gallery-viewport]");
                const track = gallery.querySelector("[data-gallery-track]");
                const slides = Array.from(
                  gallery.querySelectorAll("[data-gallery-slide]"),
                );
                const radios = Array.from(
                  gallery.querySelectorAll("[data-gallery-radio]"),
                );
                const controls = Array.from(
                  gallery.querySelectorAll("[data-gallery-select]"),
                );

                if (!viewport || !track || slides.length < 2) return;
                gallery.dataset.galleryReady = "true";

                const selectImage = (index) => {
                  const radio = radios[index];
                  const slide = slides[index];
                  if (!radio || !slide) return;

                  radio.checked = true;

                  if (window.matchMedia("(max-width: 639px)").matches) {
                    track.style.transform = "none";
                    // No sliding for visitors who turned motion off, here or in the accessibility panel.
                    const still =
                      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
                      document.documentElement.classList.contains("no-motion");
                    slide.scrollIntoView({
                      behavior: still ? "auto" : "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                    return;
                  }

                  const isRtl = getComputedStyle(gallery).direction === "rtl";
                  const offset = (isRtl ? index : -index) * 100;
                  track.style.transform =
                    "translate3d(" + offset + "%, 0, 0)";
                };

                let animationFrame = 0;
                const syncSelectedImage = () => {
                  animationFrame = 0;
                  const viewportRect = viewport.getBoundingClientRect();
                  const viewportCenter =
                    viewportRect.left + viewportRect.width / 2;
                  let selectedIndex = 0;
                  let shortestDistance = Infinity;

                  slides.forEach((slide, index) => {
                    const slideRect = slide.getBoundingClientRect();
                    const slideCenter = slideRect.left + slideRect.width / 2;
                    const distance = Math.abs(slideCenter - viewportCenter);

                    if (distance < shortestDistance) {
                      shortestDistance = distance;
                      selectedIndex = index;
                    }
                  });

                  if (radios[selectedIndex]) radios[selectedIndex].checked = true;
                };

                viewport.addEventListener(
                  "scroll",
                  () => {
                    cancelAnimationFrame(animationFrame);
                    animationFrame = requestAnimationFrame(syncSelectedImage);
                  },
                  { passive: true },
                );

                radios.forEach((radio, index) => {
                  radio.addEventListener("change", () => {
                    if (radio.checked) selectImage(index);
                  });
                });

                controls.forEach((control) => {
                  control.addEventListener("click", (event) => {
                    event.preventDefault();
                    selectImage(Number(control.dataset.gallerySelect));
                  });
                });
              });
            };

            initializeGalleries();
            new MutationObserver(initializeGalleries).observe(document.body, {
              childList: true,
              subtree: true,
            });
          })();
        `}</Script>
      ) : null}
    </div>
  );
}
