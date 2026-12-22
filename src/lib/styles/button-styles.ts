import { cn } from "@/lib/core/util";

export type ButtonVariant = "default" | "brand" | "outline" | "select";
export type ButtonSize = "default" | "lg" | "icon" | "clear";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-[background-color,border-color,color,opacity,scale] duration-150 ease-(--ease-out-strong) disabled:pointer-events-none disabled:opacity-45 motion-safe:active:scale-[0.97]";

const sizeClass: Record<ButtonSize, string> = {
  clear: "",
  default: "h-11 px-6",
  lg: "h-13 px-8 text-base",
  icon: "size-11",
};

const variantClass: Record<ButtonVariant, string> = {
  default: "bg-primary text-primary-foreground hover:opacity-88",
  brand: "bg-brand text-brand-foreground hover:opacity-90",
  outline:
    "border border-foreground/20 bg-transparent text-foreground hover:border-foreground hover:bg-accent",
  // A choice in a group, such as a size: selected={true} marks the chosen one.
  select:
    "rounded-xl border border-border bg-background px-4 text-foreground hover:border-foreground",
};

export const buttonClassName = ({
  variant = "default",
  size = "default",
  selected = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  selected?: boolean;
  className?: string;
} = {}) =>
  cn(
    base,
    sizeClass[size],
    variantClass[variant],
    selected &&
      "border-primary bg-primary text-primary-foreground hover:border-primary",
    className,
  );
