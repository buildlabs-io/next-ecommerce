import { cn } from "@/lib/core/util";
import type { ComponentProps } from "react";

// A native label: select-none already keeps a double-click from selecting its text.
export default function Label({
  className,
  ...props
}: ComponentProps<"label">) {
  return (
    <label
      className={cn(
        "flex items-center gap-2 text-sm font-semibold leading-none select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
