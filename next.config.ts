import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: {},
  webpack: (config) => {
    // Allow importing .hdr files
    config.module.rules.push({
      test: /\.(hdr)$/,
      type: "asset/resource",
    });
    return config;
  },
};

export default nextConfig;
