import { withPayload } from "@payloadcms/next/withPayload";
import createNextIntlPlugin from "next-intl/plugin";

import appConfig from "@/lib/core/config";
import type { NextConfig } from "next";
import type { RemotePattern } from "next/dist/shared/lib/image-config";

const withNextIntl = createNextIntlPlugin("./src/lib/intl/request.ts");

const remotePatternsFromConfig = (): RemotePattern[] => {
  const patterns: RemotePattern[] = [];

  if (appConfig.SERVER_URL) {
    const baseUrl = new URL(appConfig.SERVER_URL);
    patterns.push(
      ...["media", "seo-media", "gallery-media"].map((collection) => ({
        protocol: baseUrl.protocol.slice(0, -1) as "http" | "https",
        hostname: baseUrl.hostname,
        ...(baseUrl.port ? { port: baseUrl.port } : {}),
        pathname: `/api/${collection}/file/**`,
      })),
    );
  }

  if (appConfig.STORAGE_URL) {
    const storageUrl = new URL(appConfig.STORAGE_URL);

    patterns.push({
      protocol: storageUrl.protocol.slice(0, -1) as "http" | "https",
      hostname: storageUrl.hostname,
      ...(storageUrl.port ? { port: storageUrl.port } : {}),
      pathname: "/**",
    });
  }

  return patterns;
};
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,
  typescript: { ignoreBuildErrors: true },
  images: {
    unoptimized: true,
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    formats: ["image/avif", "image/webp"],
    remotePatterns: remotePatternsFromConfig(),
  },
  allowedDevOrigins:
    process.env.NODE_ENV === "development"
      ? [new URL(appConfig.SERVER_URL).hostname]
      : undefined,

  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-DNS-Prefetch-Control", value: "on" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

const config = withPayload(withNextIntl(nextConfig));
const payloadHeaders = config.headers;

// Payload asks every page for the colour-scheme client hint (Critical-CH), but only its admin uses it.
// On a first visit Chrome then requests the page twice, so the hint is kept to /admin.
export default {
  ...config,
  headers: async () =>
    ((await payloadHeaders?.()) ?? []).map((rule) =>
      rule.headers.some(({ key }) => key === "Critical-CH")
        ? { ...rule, source: "/admin/:path*" }
        : rule,
    ),
} satisfies NextConfig;
