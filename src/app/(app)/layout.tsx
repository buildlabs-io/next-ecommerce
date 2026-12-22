import localFont from "next/font/local";
import { getTranslations } from "next-intl/server";

import { AnalyticsLayout } from "@/components/layout/analytics";
import Footer from "@/components/layout/footer";
import Head from "@/components/layout/head";
import Header from "@/components/layout/header";
import appConfig from "@/lib/core/config";
import DAL from "@/lib/core/dal";
import Providers from "@/lib/providers";
import { generateMetadataLayout } from "@/lib/seo/metadata";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "@/lib/styles/globals.css";

// Rubik, self-hosted: one variable file per script, so every weight comes from a single download.
const rubikHebrew = localFont({
  src: "../../lib/styles/fonts/rubik-hebrew.woff2",
  weight: "300 900",
  variable: "--font-hebrew",
  display: "swap",
});
const rubikLatin = localFont({
  src: "../../lib/styles/fonts/rubik-latin.woff2",
  weight: "300 900",
  variable: "--font-latin",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  return generateMetadataLayout();
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfd" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0d10" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, t] = await Promise.all([
    DAL.querySiteSettings(),
    getTranslations("general"),
  ]);

  return (
    <html
      lang={appConfig.LOCAL.lang}
      dir={appConfig.LOCAL.dir}
      suppressHydrationWarning
    >
      <head>
        <Head />
      </head>
      <body className={`${rubikHebrew.variable} ${rubikLatin.variable}`}>
        <AnalyticsLayout />
        <Providers>
          <a
            href="#content"
            className="sr-only z-100 rounded-full bg-primary font-semibold text-primary-foreground focus:not-sr-only focus:px-5 focus:py-3 focus:fixed focus:inset-s-4 focus:top-4"
          >
            {t("skipToContent")}
          </a>
          <Header settings={settings} />
          <main id="content" className="flex-1">
            {children}
          </main>
          <Footer footer={settings.footer} />
        </Providers>
      </body>
    </html>
  );
}
