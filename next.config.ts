import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false
};

initOpenNextCloudflareForDev();

export default nextConfig;
