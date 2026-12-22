import { Star } from "lucide-react";
import { cn } from "@/lib/core/util";
import type { HTMLAttributes, KeyboardEvent } from "react";

type RatingProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange"> & {
  value: number;
  max?: number;
  getAriaLabel: (value: number) => string;
  onChange: (value: number) => void;
};

export default function Rating({
  value,
  max = 5,
  getAriaLabel,
  onChange,
  className,
  ...props
}: RatingProps) {
  // A radio group: one tab stop, and the arrow keys move the choice (mirrored in RTL).
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const steps: Record<string, number> = {
      ArrowUp: 1,
      ArrowDown: -1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
    };
    const next =
      event.key === "Home"
        ? 1
        : event.key === "End"
          ? max
          : event.key in steps
            ? Math.min(max, Math.max(1, (value || 0) + steps[event.key]))
            : null;
    if (next === null) return;

    const radios =
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    event.preventDefault();
    onChange(next);
    radios[next - 1]?.focus();
  };

  return (
    <div
      role="radiogroup"
      className={cn("mt-2 flex items-center gap-3", className)}
      onKeyDown={onKeyDown}
      {...props}
    >
      <div className="-ms-1.5 flex items-center">
        {Array.from({ length: max }).map((_, index) => {
          const option = index + 1;
          const active = option <= value;

          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === value}
              aria-label={getAriaLabel(option)}
              tabIndex={option === (value || 1) ? 0 : -1}
              onClick={() => onChange(option)}
              className="flex size-11 items-center justify-center rounded-full transition-[scale] duration-150 ease-(--ease-out-strong) motion-safe:active:scale-90"
            >
              <Star
                className={cn(
                  "size-7 transition-colors",
                  active
                    ? "fill-foreground text-foreground"
                    : "text-muted-foreground/45 hover:text-muted-foreground",
                )}
              />
            </button>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        dir="ltr"
        className="text-sm text-muted-foreground tabular-nums"
      >
        {value}/{max}
      </div>
    </div>
  );
}
