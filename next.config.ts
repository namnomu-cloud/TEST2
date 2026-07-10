import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Reference file uploads go through a server action as multipart
      // FormData; the framework default (1MB) is too small for real documents.
      bodySizeLimit: "15mb",
    },
  },
};

export default nextConfig;
