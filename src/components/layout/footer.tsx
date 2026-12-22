import RenderBlocks from "@/components/blocks/render-blocks";
import appConfig from "@/lib/core/config";
import type { SiteSetting } from "@/payload-types";

export default function Footer({ footer }: { footer: SiteSetting["footer"] }) {
  return (
    <footer className="mt-auto border-t border-border bg-card/60">
      <div className="container pt-14 pb-8 lg:pt-16">
        {footer?.blocks?.length ? (
          <div className="site-footer">
            <RenderBlocks blocks={footer.blocks} />
          </div>
        ) : null}

        <p className="mt-12 border-t border-border pt-6 text-sm text-muted-foreground">
          © 2027 {appConfig.SITE_NAME}
        </p>
      </div>
    </footer>
  );
}
