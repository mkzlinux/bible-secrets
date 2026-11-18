import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Server code reads Bible data and the catalog snapshot from /data at runtime.
  outputFileTracingIncludes: {
    "/api/study/[tool]": ["./data/kjv.json", "./data/strongs.json", "./data/easton.json", "./data/xrefs.json"],
    "/*": ["./data/catalog-snapshot.json"],
  },
  serverExternalPackages: ["mammoth"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
