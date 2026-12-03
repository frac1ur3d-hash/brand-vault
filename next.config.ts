import type { NextConfig } from "next";

// Keep in sync with TAILOR_BRANDS_TRACKING_URL in lib/affiliates.ts
const TAILOR_BRANDS_TRACKING_URL =
  "https://tailorbrands.go2cloud.org/aff_c?offer_id=90&aff_id=10182";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/api/download": ["./private-downloads/**/*"],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "aetherdynamics.net" }],
        destination: "https://www.aetherdynamics.net/:path*",
        permanent: true,
      },
      {
        source: "/go/tailorbrands",
        destination: TAILOR_BRANDS_TRACKING_URL,
        permanent: false,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
