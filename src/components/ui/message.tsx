import { cn } from "@/lib/core/util";
import type { ReactNode } from "react";

export default function Message({
  className,
  error,
  message,
  success,
  warning,
}: {
  className?: string;
  error?: ReactNode;
  message?: ReactNode;
  success?: ReactNode;
  warning?: ReactNode;
}) {
  const content = message ?? error ?? success ?? warning;
  if (!content) return null;

  return (
    <div
      role={error ? "alert" : undefined}
      className={cn(
        "mt-4 rounded-2xl p-4 text-foreground",
        {
          "bg-success": Boolean(success),
          "bg-warning": Boolean(warning),
          "bg-error": Boolean(error),
        },
        className,
      )}
    >
      {content}
    </div>
  );
}

/** Nothing to show yet: the empty cart, no results, a missing page. One look everywhere. */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center px-6 py-14 text-center",
        className,
      )}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="mb-5 flex size-16 items-center justify-center rounded-full bg-card text-muted-foreground ring-1 ring-border [&_svg]:size-7"
        >
          {icon}
        </span>
      ) : null}
      <p className="text-xl font-bold text-balance">{title}</p>
      {description ? (
        <p className="mt-2 max-w-sm text-pretty text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? (
        <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>
      ) : null}
    </div>
  );
}
