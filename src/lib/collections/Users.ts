import { isAdmin } from "@/lib/collections/base-fields";
import { AppConst } from "@/lib/core/types/types";
import type { CollectionConfig, PayloadRequest } from "payload";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

// Payload's token cookie is HttpOnly, so the site can't see it. This readable marker
// says an admin signed in on this browser; maxAge 0 clears it.
const setEditorCookie = (req: PayloadRequest, maxAge: number) => {
  req.responseHeaders ??= new Headers();
  req.responseHeaders.append(
    "Set-Cookie",
    `${AppConst.EDITOR_COOKIE}=1; Path=/; Max-Age=${maxAge}; SameSite=Lax`,
  );
};

export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    useAsTitle: "email",
    group: "Other",
    defaultColumns: ["email"],
  },
  auth: true,
  hooks: {
    afterLogin: [
      ({ req, user }) => {
        if (user.roles?.includes("admin")) setEditorCookie(req, THIRTY_DAYS);
      },
    ],
    afterLogout: [({ req }) => setEditorCookie(req, 0)],
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: () => false,
    delete: () => false,
    update: isAdmin,
    admin: isAdmin,
  },
  fields: [
    {
      name: "roles",
      type: "select",
      hasMany: true,
      defaultValue: ["admin"],
      options: [
        { label: "admin", value: "admin" },
        { label: "customer", value: "customer" },
      ],
      admin: {
        hidden: true,
      },
    },
  ],
};
