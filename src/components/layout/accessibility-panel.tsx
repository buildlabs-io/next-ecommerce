import {
  Accessibility,
  Contrast,
  Droplets,
  Minus,
  Pause,
  Plus,
  RotateCcw,
  SunMoon,
  Type,
  Underline,
  X,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { A11Y_TOGGLES } from "@/lib/core/accessibility";

const ICONS: Record<(typeof A11Y_TOGGLES)[number]["id"], LucideIcon> = {
  contrast: Contrast,
  invert: SunMoon,
  grayscale: Droplets,
  underline: Underline,
  readableFont: Type,
  noMotion: Pause,
};

const SMALL_BUTTON =
  "flex size-11 cursor-pointer items-center justify-center rounded-xl transition-colors hover:bg-accent aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent";

/**
 * Rendered on the server; useAccessibility in HeaderClient opens it and applies the settings.
 * Pinned to the inline end edge: the left side in Hebrew, the right side in English.
 */
export default function AccessibilityPanel() {
  const t = useTranslations("accessibility");

  return (
    <aside
      id="accessibility"
      aria-label={t("title")}
      className="fixed inset-e-0 bottom-16 z-999999"
    >
      <button
        type="button"
        data-a11y-open
        aria-controls="accessibility-panel"
        aria-expanded="false"
        aria-label={t("title")}
        className="relative flex size-11 cursor-pointer items-center justify-center rounded-s-2xl bg-primary text-primary-foreground transition-opacity hover:opacity-90"
      >
        <Accessibility className="size-5" />
        <span
          data-a11y-dot
          hidden
          className="absolute -top-1 -inset-s-1 size-3 rounded-full border-2 border-background bg-brand"
        />
      </button>

      <div
        id="accessibility-panel"
        hidden
        role="group"
        aria-labelledby="accessibility-panel-title"
        className="absolute inset-e-13 bottom-0 w-76 max-w-[calc(100vw-4.5rem)] overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <p
            id="accessibility-panel-title"
            className="flex items-center gap-2 font-bold"
          >
            <Accessibility className="size-5 text-brand" />
            {t("title")}
          </p>
          <button
            type="button"
            data-a11y-close
            aria-label={t("close")}
            className={SMALL_BUTTON}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-3 p-3">
          <div
            dir="ltr"
            className="flex items-center justify-between rounded-xl border border-border p-1"
          >
            <button
              type="button"
              data-a11y-size="-1"
              aria-label={t("zoomOut")}
              className={SMALL_BUTTON}
            >
              <Minus className="size-4" />
            </button>
            <p aria-live="polite" className="text-sm">
              {t("textSize")}{" "}
              <span data-a11y-size-value className="font-bold">
                100%
              </span>
            </p>
            <button
              type="button"
              data-a11y-size="1"
              aria-label={t("zoomIn")}
              className={SMALL_BUTTON}
            >
              <Plus className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {A11Y_TOGGLES.map(({ id, htmlClass }) => {
              const Icon = ICONS[id];
              return (
                <button
                  key={id}
                  type="button"
                  data-a11y-toggle={htmlClass}
                  aria-pressed="false"
                  className="flex min-h-18 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-border px-2 py-2.5 text-center text-sm leading-tight text-muted-foreground transition-colors hover:border-brand hover:text-foreground aria-pressed:border-brand aria-pressed:bg-accent aria-pressed:font-bold aria-pressed:text-foreground"
                >
                  <Icon className="size-5" />
                  {t(id)}
                </button>
              );
            })}
          </div>

          <div className="flex justify-end border-t border-border pt-3">
            <button
              type="button"
              data-a11y-reset
              aria-disabled="true"
              className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm transition-colors hover:bg-accent aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent"
            >
              <RotateCcw className="size-4" />
              {t("reset")}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
