import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  reactStrictMode: true,
  allowedDevOrigins: ["10.2.0.2", "localhost", "127.0.0.1"],
};

export default nextConfig;
