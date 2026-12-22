import { PackageSearch } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { LazyAutoScrollRow } from "@/components/shared/lazy";
import ModelCard from "@/components/shared/model-card";
import { EmptyState } from "@/components/ui/message";
import { RoutePath } from "@/lib/core/types/types";
import { cn } from "@/lib/core/util";
import type { CardModel } from "@/components/shared/model-card";

export type DisplayMode = "grid" | "autoScroll";

export default async function GridOrAutoScroll({
  models,
  route,
  displayMode = "grid",
  gridClassName,
}: {
  models: CardModel[];
  route: RoutePath;
  displayMode?: DisplayMode;
  gridClassName?: string;
}) {
  if (!models.length) {
    const t = await getTranslations("archive");
    return (
      <EmptyState
        icon={<PackageSearch />}
        title={t(`notFound.${route}`)}
        className="rounded-3xl bg-card [&>span]:bg-background"
      />
    );
  }

  if (displayMode === "autoScroll") {
    return (
      <LazyAutoScrollRow>
        {models.map((model) => (
          <ModelCard key={model.id} model={model} route={route} />
        ))}
      </LazyAutoScrollRow>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-10",
        gridClassName,
      )}
    >
      {models.map((model) => (
        <div key={model.id} className="h-full min-w-0">
          <ModelCard model={model} route={route} />
        </div>
      ))}
    </div>
  );
}
