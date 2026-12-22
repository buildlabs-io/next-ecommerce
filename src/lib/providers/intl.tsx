import { NextIntlClientProvider } from "next-intl";

import appConfig from "@/lib/core/config";
import { messages } from "@/lib/intl/request";
import type { ReactNode } from "react";

// Only what client components read goes to the browser: the store's texts, or the admin's.
const SCOPES = {
  store: ["general", "cart", "checkout", "product", "review_form"],
  admin: ["admin"],
} satisfies Record<string, (keyof typeof messages)[]>;

type Scope = keyof typeof SCOPES;

const pick = (
  keys: readonly (keyof typeof messages)[],
): Partial<typeof messages> =>
  Object.fromEntries(keys.map((key) => [key, messages[key]]));

// Built once: the texts never change while the server runs.
const SCOPED_MESSAGES: Record<Scope, Partial<typeof messages>> = {
  store: pick(SCOPES.store),
  admin: pick(SCOPES.admin),
};

export const IntlProvider = ({
  children,
  scope = "store",
}: {
  children: ReactNode;
  scope?: Scope;
}) => (
  <NextIntlClientProvider
    locale={appConfig.LOCAL.lang}
    messages={SCOPED_MESSAGES[scope]}
  >
    {children}
  </NextIntlClientProvider>
);
