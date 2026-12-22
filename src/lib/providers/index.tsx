import { EcommerceProvider } from "@payloadcms/plugin-ecommerce/client/react";

import appConfig from "@/lib/core/config";
import { IntlProvider } from "@/lib/providers/intl";
import type { ReactNode } from "react";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <IntlProvider>
      <EcommerceProvider
        enableVariants={true}
        api={{
          serverURL: appConfig.SERVER_URL,
          cartsFetchQuery: {
            depth: 2,
            populate: {
              products: {
                slug: true,
                title: true,
                meta: { image: true },
                priceInUSD: true,
                originalPriceInUSD: true,
              },
              variants: {
                priceInUSD: true,
                priceInUSDEnabled: true,
                originalPriceInUSD: true,
                options: true,
              },
            },
          },
        }}
      >
        {children}
      </EcommerceProvider>
    </IntlProvider>
  );
}
