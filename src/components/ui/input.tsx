import { cn } from "@/lib/core/util";
import type { ComponentProps } from "react";

/** The look of every text field; a textarea adds its own height. */
export const fieldClassName =
  "mt-2 w-full min-w-0 rounded-xl border border-input bg-background px-4 text-base text-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground/60 focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground focus-visible:outline-none aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive disabled:cursor-not-allowed disabled:opacity-50";

export default function Input({
  className,
  ...props
}: ComponentProps<"input">) {
  return <input className={cn(fieldClassName, "h-12", className)} {...props} />;
}
