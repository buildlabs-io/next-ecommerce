import { PayloadAdminBar } from "@payloadcms/admin-bar";
import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import appConfig from "@/lib/core/config";
import { AppConst } from "@/lib/core/types/types";
import { cn } from "@/lib/core/util";
import type { PayloadMeUser } from "@payloadcms/admin-bar";

const isAdminUser = (user: PayloadMeUser) =>
  Boolean(
    user &&
    "roles" in user &&
    Array.isArray(user.roles) &&
    user.roles.includes("admin"),
  );

/** Edit links for a signed-in admin, and live refresh while previewing a draft. It asks the API who is signed in. */
export default function AdminBar({ preview }: { preview: boolean }) {
  const [show, setShow] = useState(false);
  const router = useRouter();

  const onAuthChange = useCallback((user: PayloadMeUser) => {
    // null means no one is signed in (undefined is still loading): drop the marker so later visits don't load the bar.
    if (user === null)
      document.cookie = `${AppConst.EDITOR_COOKIE}=; Path=/; Max-Age=0`;
    setShow(isAdminUser(user));
  }, []);

  return (
    <div
      dir="ltr"
      data-theme="dark"
      className={cn(
        "hidden w-full bg-background text-foreground",
        show && "md:block",
      )}
    >
      {preview && (
        <RefreshRouteOnSave
          refresh={router.refresh}
          serverURL={appConfig.SERVER_URL}
        />
      )}
      <div className="container py-2">
        <PayloadAdminBar
          preview={preview}
          className="py-1 text-sm text-foreground"
          classNames={{
            controls: "font-medium text-foreground",
            logo: "text-foreground",
            user: "text-foreground",
          }}
          cmsURL={appConfig.SERVER_URL}
          logo={<span className="font-bold">Dashboard</span>}
          onAuthChange={onAuthChange}
          onPreviewExit={() => {
            fetch(`${appConfig.SERVER_URL}/preview/exit`).then(() => {
              router.push("/");
              router.refresh();
            });
          }}
          style={{
            backgroundColor: "transparent",
            padding: 0,
            position: "relative",
            zIndex: "unset",
          }}
        />
      </div>
    </div>
  );
}
