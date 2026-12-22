import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Children,
  type ReactNode,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import appConfig from "@/lib/core/config";
import { cn, isMotionReduced, REDUCED_MOTION_QUERY } from "@/lib/core/util";

// The system setting, or "stop animations" in the accessibility panel (a class on <html>).
const subscribeToReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  const observer = new MutationObserver(onChange);
  query.addEventListener("change", onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => {
    query.removeEventListener("change", onChange);
    observer.disconnect();
  };
};

// The server cannot know the setting, so it renders the usual case: motion allowed.
const usePrefersReducedMotion = () =>
  useSyncExternalStore(subscribeToReducedMotion, isMotionReduced, () => false);

/** Cards that drift sideways. They are rendered on the server, so they are in the page before any script runs. */
export default function AutoScrollRow({ children }: { children: ReactNode }) {
  const itemCount = Children.count(children);
  const t = useTranslations("general");
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const canMove = !prefersReducedMotion && !isPaused;
  const autoScroll = useMemo(
    () =>
      AutoScroll({
        active: canMove && itemCount >= 3,
        breakpoints: {
          "(min-width: 1024px)": { active: canMove && itemCount >= 5 },
        },
        speed: 0.5,
        stopOnFocusIn: true,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    [itemCount, canMove],
  );
  const [emblaRef] = useEmblaCarousel(
    {
      align: "start",
      containScroll: false,
      direction: appConfig.LOCAL.dir,
      loop: true,
    },
    [autoScroll],
  );

  return (
    <div className="min-w-0">
      {/* A keyboard user who tabs to a card stops the row, and Embla brings that card into view. */}
      <div ref={emblaRef} className="overflow-hidden">
        <ul className="flex gap-3 sm:gap-5">
          {Children.map(children, (child) => (
            <li className="min-w-0 flex-[0_0_46%] sm:flex-[0_0_31%] lg:flex-[0_0_23%]">
              {child}
            </li>
          ))}
        </ul>
      </div>

      {!prefersReducedMotion && itemCount >= 3 && (
        <button
          type="button"
          aria-label={t(isPaused ? "playMotion" : "pauseMotion")}
          className={cn(
            "icon-button mt-4 border border-border",
            itemCount < 5 && "lg:hidden",
          )}
          onClick={() => setIsPaused((paused) => !paused)}
        >
          {isPaused ? (
            <Play className="size-4" />
          ) : (
            <Pause className="size-4" />
          )}
        </button>
      )}
    </div>
  );
}
